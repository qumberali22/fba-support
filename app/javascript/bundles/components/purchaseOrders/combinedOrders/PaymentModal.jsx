import React, { useState } from 'react';
import { Modal, List, Row, Col, Card, Icon, Spin, Button, Tooltip, Steps, Alert, Form, Input } from 'antd';
import { round, isEmpty } from 'lodash';
import { Elements, StripeProvider } from 'react-stripe-elements';

const { Step } = Steps;

import NewCardPayment from './NewCardPayment.jsx';

const formatAmount = (amount) => {
  let value = '$0.00';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const submit = (props) => {
  const { form, getCardAccessToken, drawerExtras, addNewCard, getUserCards, setisAddNewCard, closeModal } = props;
  const { user } = drawerExtras || {};
  const { id } = user || {};
  const { validateFieldsAndScroll, resetFields } = form;

  validateFieldsAndScroll((err, values) => {
    if (err) return;

    getCardAccessToken(values).then(({ payload }) => {
      const { token } = payload || {};
      addNewCard({ id, token }).then(({ payload }) => {
        const { success, id } = payload || {};
        if (success) {
          getUserCards(id);
          setisAddNewCard(false);
        }
      });
    })

  })
}

const validateMonth = (rule, value, callback) => {
  if (!(value > 0 && value < 13)) {
    callback('Please Enter a valid Month !')
  } else {
    callback()
  }
}

const renderAddAndViewCards = (props, setSelectedCard, setCurrentStep) => {
  const {
    cards,
    fetchingForCards,
    fetchingForNewCard,
    form
  } = props;
  const { getFieldDecorator } = form;
  return (
    <div style={{ marginTop: '19px' }}>
      <Card
        actions={[
          <Button type='primary' loading={fetchingForNewCard} onClick={() => submit(props)}>{fetchingForNewCard ? 'Adding card' : 'Add Card'}</Button>
        ]}
      >
        <Card.Grid style={{ 'width': '100%' }}>
          <div className='checkout'>
            <Form
              layout="vertical"
              name="basic"
              hideRequiredMark={true}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ width: '30%' }}>
                  <Form.Item
                    name="cardNumber"
                  >
                    {getFieldDecorator('cardNumber', {
                      rules: [
                        { required: true, message: 'Please Enter the Card Number' },
                        { min: 16, max: 16 }
                      ]
                    })(
                      <Input placeholder="Card Number" />
                    )}
                  </Form.Item>
                </div>
                <div style={{ width: "22%" }}>
                  <Form.Item
                    name="cardDate"
                  >
                    {getFieldDecorator('expiryMonth', {
                      rules: [
                        { required: true, message: 'Please enter the correct card expiry Month !' },
                        { min: 2, max: 2 },
                        { validator: validateMonth }
                      ]
                    })(
                      <Input placeholder="Expiry Month (MM)" />
                    )}
                  </Form.Item>
                </div>
                <div style={{ width: '22%' }}>
                  <Form.Item
                    name="cardDate"
                  >
                    {getFieldDecorator('expiryYear', {
                      rules: [
                        { required: true, message: 'Please enter the card expiry Year !' },
                        { min: 4, max: 4 }
                      ]
                    })(
                      <Input placeholder="Expiry Year (YYYY)" />
                    )}
                  </Form.Item>
                </div>
                <div style={{ width: '22%' }}>
                  <Form.Item
                    name="cvc"
                  >
                    {
                      getFieldDecorator('cvc', {
                        rules: [
                          { required: true, message: 'Please enter the cvc number' },
                          { min: 3, max: 4 }
                        ]
                      })(
                        <Input placeholder="CVC (Three Digit number)" />
                      )
                    }
                  </Form.Item>
                </div>
              </div>
            </Form>
          </div>
        </Card.Grid>
      </Card>
      <div style={{ marginTop: '20px' }}>
        <Spin tip='Loading...' spinning={fetchingForCards}>
          <List
            style={{ maxHeight: '200px', overflow: 'auto' }}
            grid={{ column: 1 }}
            dataSource={cards}
            renderItem={(item, index) => {
              const { id, object, bank_name, cardType, expYear, expMonth, accountNumber, number } = item || {};
              let last4 = accountNumber ? accountNumber.substr(-4) : number.substr(-4);
              return (
                <List.Item>
                  <Card
                    headStyle={{ height: 0 }}
                    bodyStyle={{ padding: 10 }}
                    title={<div>{index + 1}: <Icon style={{ fontSize: '20px', padding: '0 10px', color: 'black' }} type={object === 'card' ? 'credit-card' : 'bank'} /> XXXX XXXX XXXX {last4}</div>}
                    extra={[
                      <div key='1' style={{ marginTop: '-7px' }}>
                        <Button
                          onClick={() => {
                            setSelectedCard({
                              id,
                              last4
                            });
                            setCurrentStep(1);
                          }}
                          size='small'
                          type='primary'>
                          Select Card
                        </Button>
                      </div>
                    ]}
                  >
                    <Row type="flex" justify="start">
                      <Col span={6}><b>{`Type: `}</b>{cardType ? 'Credit Card' : 'Bank Account'}</Col>
                      {bank_name ? <Col span={6}><b>Bank Name: </b>{bank_name}</Col> : null}
                      {cardType ? <Col span={6}><b>Card Brand: </b>{cardType}</Col> : null}
                      {cardType ? <Col span={6}><b>{`Expiry date: `}</b>{`${expMonth}/${expYear}`}</Col> : null}
                    </Row>
                  </Card>
                </List.Item>
              )
            }}
          />
        </Spin>
      </div>
    </div>
  );
};

const renderPaymentInformation = (props, selectedCard, setCard, setStep) => {
  const {
    drawerExtras,
    fetchingForCharging
  } = props;
  const {
    balanceDue: amountToBeCharged,
    user
  } = drawerExtras || {};
  const { credit_amount: creditAmount } = user || {};
  return (
    <div style={{ height: '100%', width: '100%', marginTop: '19px' }}>
      <p style={{ marginTop: '30px', fontSize: '16px' }}>Selected Card: <b>XXXX XXXX XXXX {selectedCard.last4}</b></p>
      <div style={{ textAlign: 'center' }}>
        <Alert
          style={{ marginBottom: '20px' }}
          message={`User Credit: ${formatAmount(creditAmount)}`}
          description='Your credit amount will be given first priority while charging'
          type='info'
          showIcon
        />
        You will be charged total of <b>${round(Number(amountToBeCharged), 2)}</b> amount after adding card.
      </div>
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <Button style={{ marginRight: 5 }} onClick={() => {
          setStep(0);
          setCard({});
        }} icon='left'>Change Card</Button>
        <Button onClick={() => chargePayment(props, selectedCard, setCard, setStep)} loading={fetchingForCharging} disabled={fetchingForCharging} type='primary'>Charge</Button>
      </div>
    </div>
  );
};

const chargePayment = (props, selectedCard, setSelectedCard, setCurrentStep) => {
  const {
    confirmPaymentForSalesConfirmationInvoice,
    drawerExtras,
    closeModal,
    nodeReference,
    setDrawerExtras,
    subGridApi,
    gridApi,
    mainGridNodeReference
  } = props;
  const {
    balanceDue,
    pending_po_index_id: pendingPoIndexId
  } = drawerExtras || {};
  confirmPaymentForSalesConfirmationInvoice({
    amount: round(Number(balanceDue), 2),
    pendingPoIndexId,
    cardId: selectedCard.id
  }).then(({ payload }) => {
    const { success, pendingPoIndex, orderData } = payload || {};
    const { charged_amount: amountCharged } = orderData || {};
    const { vendor, charged_amount, charged_at, charged } = pendingPoIndex || {};
    const { user: updatedUser } = vendor || {};
    if (success) {
      mainGridNodeReference.data.charged_amount = amountCharged;
      gridApi.refreshCells({
        rowNodes: [mainGridNodeReference],
        force: true
      });

      nodeReference.data.user.credit_amount = updatedUser.credit_amount;

      nodeReference.data.charged = charged;
      nodeReference.data.charged_at = charged_at;
      nodeReference.data.charged_amount = charged_amount;

      setDrawerExtras({
        ...drawerExtras,
        charged,
        charged_at,
        charged_amount,
        user: {
          ...updatedUser
        }
      });
      subGridApi.refreshCells({
        rowNodes: [nodeReference],
        force: true
      });
    }
    closeModal();
    setSelectedCard({});
    setCurrentStep(0);
  });
}

const PaymentModal = (props) => {
  const {
    isAddNewCard,
    closeModal
  } = props;
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedCard, setSelectedCard] = useState({});
  return (
    <div>
      <Modal
        width='50%'
        destroyOnClose={true}
        footer={null}
        maskClosable={false}
        visible={isAddNewCard}
        onCancel={() => {
          closeModal();
          setSelectedCard({});
          setCurrentStep(0);
        }}
      >
        <div>
          <div style={{ marginTop: '19px' }}>
            <Steps current={currentStep}>
              <Step title="Add and View Cards" />
              <Step title="Charge Payment" />
            </Steps>
            {currentStep === 0 && renderAddAndViewCards(props, setSelectedCard, setCurrentStep)}
            {(currentStep === 1 && (!isEmpty(selectedCard))) && renderPaymentInformation(props, selectedCard, setSelectedCard, setCurrentStep)}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Form.create({ name: 'chargeCardForm' })(PaymentModal);