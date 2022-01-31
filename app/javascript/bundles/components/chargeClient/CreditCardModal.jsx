import React from 'react';
import { Modal, Card, Button, Form, Input, notification } from 'antd';

const submit = (props, userId) => {
  const { form, getCardAccessToken, addNewCard, getUserCardsAndBanks, closeCreditCardModal } = props || {};
  const { validateFieldsAndScroll, resetFields } = form || {};

  validateFieldsAndScroll((err, values) => {
    if (err) return;

    getCardAccessToken(values).then(({ payload }) => {
      const { token } = payload || {};
      addNewCard({ userId, token }).then(({ payload }) => {
        const { success } = payload || {};
        if (success) {
          getUserCardsAndBanks({ userId });
        }
        resetFields();
        closeCreditCardModal();
      });
    }).catch((err) => {
      console.log(err);
      notification.error({
        message: "ADD NEW CREDIT CARD",
        description: 'Something went wrong !!',
        top: 65,
      });
      closeCreditCardModal();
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

const CreditCardModal = (props) => {
  const {
    form,
    combinedOrders,
    closeCreditCardModal,
    isAddNewCreditCardModalVisible
  } = props || {};

  const { pendingPoIndex, fetchingForNewCard } = combinedOrders || {};
  const { vendor } = pendingPoIndex || {};
  const { user } = vendor || {};
  const { full_name, id: userId, email } = user || {};
  const { getFieldDecorator } = form || {};

  return (
    <div>
      <Modal
        width='60%'
        title='Add New Card'
        visible={isAddNewCreditCardModalVisible}
        maskClosable={false}
        footer={null}
        destroyOnClose={true}
        closable={true}
        onCancel={() => closeCreditCardModal()}
      >
        <div>
          <Card
            actions={[
              <Button type='primary' loading={fetchingForNewCard} onClick={() => submit(props, userId)}>{fetchingForNewCard ? 'Adding card' : 'Add Card'}</Button>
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
    </div>
  );
};

export default Form.create({ name: 'creditCardForm' })(CreditCardModal);