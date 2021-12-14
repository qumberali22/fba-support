import React, { Fragment, useState, useEffect } from 'react';
import { Modal, List, Row, Col, Card, Icon, Spin, Button, Tooltip, Alert, Form, Input, PageHeader, Drawer } from 'antd';
import { round, isEmpty } from 'lodash';
import BankAccountModal from '../payment/BankAccountModal';
import { getPreviewForPDF } from '../../../utils/invoices/poInvoice';

const formatAmount = (amount) => {
  let value = '$0.00';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const submit = (props) => {
  console.log({ props });
  const { form, getCardAccessToken, addNewCard, getUserCardsAndBanks, drawerExtras, setisAddNewCard, closeModal } = props || {};
  console.log({ drawerExtras });
  const { user } = drawerExtras || {};
  const { id } = user || {};
  const { validateFieldsAndScroll, resetFields } = form;

  validateFieldsAndScroll((err, values) => {
    if (err) return;

    getCardAccessToken(values).then(({ payload }) => {
      const { token } = payload || {};
      addNewCard({ userId: id, token }).then(({ payload }) => {
        const { success, id } = payload || {};
        if (success) {
          getUserCardsAndBanks({ userId: id });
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

const getMappedInvoiceItemsForSales = ({
  pendingPos,
  isPdfSimple,
  isSubChargeSkipped
}) => {
  let totalOrder = 0.0;
  let totalReceived = 0.0;
  let totalDifference = 0.0;

  if (pendingPos?.length > 0) {
    pendingPos.map((invoiceItem) => {
      const {
        order_cost: orderCost,
      } = invoiceItem;
      if (!isNaN(Number(orderCost))) {
        totalOrder += round(Number(orderCost), 2);
      } else {
        totalOrder += 0.0;
      }
    });

    if (!isPdfSimple) {
      if (isSubChargeSkipped) {
        return [totalOrder];
      }
      const cardSubCharge = totalOrder * 3.5 * 0.01;
      return [totalOrder, cardSubCharge];
    }
    totalDifference = totalOrder - totalReceived;
  }
  return [totalOrder, totalReceived, totalDifference];
};

const calculateDueBalance = (pendingPos, isSubChargeSkipped) => {
  const [subTotalOrder, cardSubCharge] = getMappedInvoiceItemsForSales({
    pendingPos,
    isPdfSimple: false,
    isSubChargeSkipped
  });
  let balanceDueForOrder = subTotalOrder || 0.0;
  if (!isSubChargeSkipped) {
    balanceDueForOrder += cardSubCharge || 0.0;
  }
  return { balanceDue: balanceDueForOrder };
};

const renderAddAndViewCards = (props, setSelectedCard, setCurrentStep, setIsAddNewCreditCardModalVisible, setIsAddBankModalOpen) => {
  const {
    cards,
    fetchingForNewCard,
    form,
    combinedOrders
  } = props || {};
  const { fetchingForCards } = combinedOrders || {};
  const { getFieldDecorator } = form || {};
  return (
    <div style={{ height: 'calc(30rem)', width: '100%' }}>
      <PageHeader
        style={{ height: '54px' }}
        title="Add and View Cards"
        extra={[
          <Fragment>
            <Button
              icon='bank'
              onClick={() => setIsAddBankModalOpen(true)}
            >
              Add Bank Account
            </Button>
            <Button
              type="primary"
              icon="plus-circle"
              onClick={() => setIsAddNewCreditCardModalVisible(true)}
            >
              Add New Credit Card
            </Button>
          </Fragment>
        ]}
      />

      {/* <Card
        actions={[
          <Button type='primary' loading={fetchingForNewCard} onClick={() => submit(props)}>{fetchingForNewCard ? 'Adding card' : 'Add Card'}</Button>
        ]}
      >
      <Button type='primary' loading={loading} onClick={() => submit()}>{loading ? 'Adding card' : 'Add Card'}</Button>
      </Card> */}
      <div style={{ marginTop: 7, border: '1px solid black', height: 'calc(100% - 54px)' }}>
        <Spin tip='Loading...' spinning={fetchingForCards}>
          <List
            style={{ height: '100%', overflow: 'auto' }}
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

const renderPaymentInformation = (props, selectedCard, setCard, setStep, client) => {
  const {
    fetchingForCharging,
    pending_po_index,
    combinedOrders
  } = props || {};
  const { pending_po_index: pendingPos, pendingPoIndex } = combinedOrders || {};
  const { is_skip_surcharge } = pendingPoIndex || {};
  const { balanceDue: amountToBeCharged } = calculateDueBalance(pendingPos, is_skip_surcharge) || {};
  const { credit_amount: creditAmount } = client || {};
  return (
    <div style={{ height: 'calc(28rem)', width: '100%', marginTop: '22px' }}>
      <PageHeader
        style={{ height: '54px' }}
        title="Charge Payment"
      />
      <p style={{ marginTop: '8px', fontSize: '16px' }}>Selected Card: <b>XXXX XXXX XXXX {selectedCard.last4}</b></p>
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
        <Tooltip title='Already Charged ??????'>
          <Button onClick={() => chargePayment(props, selectedCard, setCard, setStep)} loading={fetchingForCharging} disabled={fetchingForCharging} type='primary'>Charge</Button>
        </Tooltip>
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

function convertImgToBase64(url, callback, outputFormat) {
  return new Promise((resolve, reject) => {
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d');
    var img = new Image;
    img.crossOrigin = 'Anonymous';
    img.onload = function () {
      canvas.height = img.height;
      canvas.width = img.width;
      ctx.drawImage(img, 0, 0);
      var dataURL = canvas.toDataURL(outputFormat || 'image/jpeg');
      callback.call(this, dataURL);
      // Clean up
      canvas = null;
      resolve(dataURL);
    };
    img.src = url;
  })
}

const handleViewPdf = (props, setIsPdfDrawerVisible, setInvoicePdf, setConvertingImageToBase64) => {
  const { combinedOrders } = props || {};
  const { pending_po_index: pending_pos, pendingPoIndex } = combinedOrders || {};
  const { is_skip_surcharge: isSkipSurcharge, po_code, vendor, company } = pendingPoIndex || {};
  const { logo } = company || {};
  const { user } = vendor || {};

  let img64;
  setConvertingImageToBase64(true);
  convertImgToBase64(logo, (base_url) => { img64 = base_url })
    .then(() => {
      setConvertingImageToBase64(false);
      const pendingPoData = {
        user: {
          name: user?.full_name,
          company: user?.company?.name
        },
        po_name: po_code,
        pending_pos
      };
      const { previewPDF } = getPreviewForPDF({
        pendingPoData,
        isPdfSimple: false,
        isSkipSurcharge,
        logo: img64
      });

      setInvoicePdf(previewPDF);
      setIsPdfDrawerVisible(true);
    }).catch((err) => {
      notification.error({
        message: "View Sales Confirmation PDF",
        description: 'Something went wrong !!',
        top: 65,
      });
      setConvertingImageToBase64(false);
      console.log({ err })
    });
}

const ChargeClientApp = (props) => {
  const {
    isAddNewCard,
    closeModal,
    currentUser,
    form,
    combinedOrders
  } = props || {};
  const { full_name, id, email } = currentUser || {};
  const { getFieldDecorator } = form;

  const [currentStep, setCurrentStep] = useState(0);
  const [client, setClient] = useState({});
  const [selectedCard, setSelectedCard] = useState({});
  const [invoicePdf, setInvoicePdf] = useState(false);
  const [isPdfDrawerVisible, setIsPdfDrawerVisible] = useState(false);
  const [isAddBankModalOpen, setIsAddBankModalOpen] = useState(false);
  const [isAddNewCreditCardModalVisible, setIsAddNewCreditCardModalVisible] = useState(false);
  const [convertingImageToBase64, setConvertingImageToBase64] = useState(false);

  const url = new URL(window.location.href);
  const pending_po_index_id = url.pathname.split('/')[3];

  const { pendingPoIndex, fetching, fetchingForCards, fetchingForNewCard } = combinedOrders || {};
  const { po_code } = pendingPoIndex || {};

  useEffect(() => {
    const { getPendingPos, getUserCardsAndBanks } = props || {};
    getPendingPos(pending_po_index_id).then((res) => {
      const { payload } = res || {};
      const { pendingPoIndex } = payload || {};
      const { vendor } = pendingPoIndex || {};
      const { user } = vendor || {};
      setClient(user);
      getUserCardsAndBanks({ userId: user?.id }).then((res) => {




        console.log({ res });
      });
    });
  }, [])

  return (
    <div id='ChargeClientApp-parent-component'>
      <Spin tip='Loading...' spinning={fetching || fetchingForCards || convertingImageToBase64}>

        <PageHeader
          style={{ height: '54px' }}
          title={<span>PO#: <span style={{ color: 'turquoise' }}>{po_code || 'N/A'}</span></span>}
          extra={[
            <Fragment>
              <Button onClick={() => handleViewPdf(props, setIsPdfDrawerVisible, setInvoicePdf, setConvertingImageToBase64)} size='small'>
                <Icon theme='filled' style={{ color: '#FF3232' }} type='file-pdf' /> Sales Confirmation PDF
              </Button>
            </Fragment>
          ]}
        />

        <Modal
          width='60%'
          title='Add New Card'
          visible={isAddNewCreditCardModalVisible}
          destroyOnClose={true}
          maskClosable={false}
          footer={null}
          onCancel={() => setIsAddNewCreditCardModalVisible(false)}>
          <div>
            <Card
              actions={[       //fetchingForNewCard ?????
                <Button type='primary' loading={fetchingForNewCard} onClick={() => submit(props)}>{fetchingForNewCard ? 'Adding card' : 'Add Card'}</Button>
              ]}
              style={{ width: '100%' }}>

              <Card.Grid style={{ 'width': '100%' }}>
                <Input
                  style={{ marginBottom: 10 }}
                  defaultValue={full_name}
                  disabled
                  addonBefore='Name'>
                </Input>
                <Input
                  disabled
                  defaultValue={email}
                  addonBefore='Email'>
                </Input>
              </Card.Grid>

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
                              { required: true, message: 'Please Enter the Card Number' }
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
                              { required: true, message: 'Please enter the correct card expiry Month!' },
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
                              { required: true, message: 'Please enter the card expiry Year!' },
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
          </div>
        </Modal>


        <Drawer
          style={{ marginTop: '55px' }}
          maskClosable={false}
          bodyStyle={{ height: 'calc(100% - 55px)' }}
          title={
            <div style={{ height: '22px' }}>
              <div style={{ float: 'left' }}>
                Sales Confirmation
              </div>
            </div>
          }
          width='70%'
          onClose={() => setIsPdfDrawerVisible(false)}
          visible={isPdfDrawerVisible}>
          <div id='mainDivForCombinedOrderInvoicePdfPreview' style={{ height: 'calc(100% - 110px)' }}>
            <iframe src={invoicePdf} type='application/pdf' style={{
              overflow: 'auto',
              width: '100%',
              height: 'calc(100% + 50px)'
            }} />
          </div>
        </Drawer>


        <BankAccountModal
          {...{ isAddBankModalOpen }}
          // allowOnSuccessFlag: false
          paymentFormProps={{ ...props, current_user: currentUser }}
          onClose={() => setIsAddBankModalOpen(false)}
        />

        {/* <Modal
        width='50%'
        destroyOnClose={true}
        footer={null}
        maskClosable={false}
        // visible={isAddNewCard}
        visible={true}
        onCancel={() => {
          closeModal();
          setSelectedCard({});
          setCurrentStep(0);
        }}
      > */}
        {/* {currentStep === 0 && renderAddAndViewCards(props, setSelectedCard, setCurrentStep)} */}
        {renderAddAndViewCards(props, setSelectedCard, setCurrentStep, setIsAddNewCreditCardModalVisible, setIsAddBankModalOpen)}
        {/* {(currentStep === 1 && (!isEmpty(selectedCard))) && renderPaymentInformation(props, selectedCard, setSelectedCard, setCurrentStep)} */}
        {/* {currentStep === 0 && renderPaymentInformation(props, selectedCard, setSelectedCard, setCurrentStep)} */}
        {renderPaymentInformation(props, selectedCard, setSelectedCard, setCurrentStep, client)}
      </Spin>
    </div>
  );
};

export default Form.create({ name: 'chargeCardForm' })(ChargeClientApp);