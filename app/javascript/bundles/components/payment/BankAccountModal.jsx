import React, { useState } from 'react';
import { Input, Modal, Form, Select, notification } from 'antd';
const { Group } = Input;
const { Option } = Select;

const formItemStyle = {
  marginBottom: '0px'
}

const stripe = Stripe(process.env.STRIPE_PUBLISHABLE_KEY);

const BankAccountModal = ({
  form,
  isAddBankModalOpen,
  onClose,
  addBankAccountWithStripe,
  getCardsForUser,
  current_user,
  onSuccess,
  getBankAccountToken
}) => {
  const [loading, setLoading] = useState(false);
  const { getFieldDecorator, validateFieldsAndScroll, resetFields } = form;
  const { id: userId } = current_user;

  const handleSubmitAccount = () => {
    validateFieldsAndScroll((err, values) => {
      if (err) return;
      setLoading(true);
      getBankAccountToken(values).then(({ payload }) => {
        addBankAccountWithStripe(payload)
      })
      setLoading(false);

      //   stripe
      //     .createToken('bank_account', {
      //       country: 'US',
      //       currency: 'usd',
      //       routing_number: rountingNumber,
      //       account_number: accountNo,
      //       account_holder_name: name,
      //       account_holder_type: type,
      //     })
      //     .then(({ token, error }) => {
      //       if (error) {
      //         setLoading(false)
      //         const { message } = error || {};
      //         return notification.error({
      //           message: 'ADD BANK ACCOUNT',
      //           description: message || 'Something went wrong',
      //           top: 65
      //         });
      //       }

      //       addBankAccountWithStripe({ token: token.id })
      //         .then(({ isAdded }) => {
      //           setLoading(false);
      //           if (!isAdded) return;

      //           onSuccess && onSuccess();
      //           getCardsForUser(userId);
      //           resetFields();
      //           onClose();
      //         });

      //     });
    });
  }

  return (
    <Modal
      width='50%'
      title='Add New Bank Account'
      visible={isAddBankModalOpen}
      onOk={handleSubmitAccount}
      okText='Add Bank Account'
      confirmLoading={loading}
      destroyOnClose={true}
      onCancel={() => {
        resetFields();
        onClose();
      }}
      maskClosable={false}>
      <Form
        layout='vertical'
        colon={false}
        hideRequiredMark={true}>
        <Form.Item style={formItemStyle}>
          {getFieldDecorator('name', {
            rules: [
              { required: true, message: 'Please Enter You Name' }
            ]
          })(
            <Input
              addonBefore='Account Holder Name'
              style={{ width: '100%' }}
              placeholder='Enter Your Name'
            />
          )}
        </Form.Item>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ width: '48%' }}>
            <Form.Item style={formItemStyle}>
              {getFieldDecorator('rountingNumber', {
                rules: [
                  { required: true, message: 'Enter Routing Number' }
                ]
              })(
                <Input
                  addonBefore='Rounting Number'
                  style={{ width: '100%' }}
                  placeholder='e.g 110000000'
                />
              )}
            </Form.Item>
          </div>
          <div style={{ width: '48%' }}>
            <Form.Item style={formItemStyle}>
              <Group compact>
                <Input
                  value='Account Type'
                  disabled
                  style={{
                    width: '110px',
                    color: 'rgba(0, 0, 0, .65)',
                    cursor: 'default'
                  }}
                />
                {getFieldDecorator('type', {
                  rules: [
                    { required: true, message: 'Select Account Type' }
                  ]
                })(
                  <Select
                    style={{ width: 'calc(100% - 110px)' }}
                    placeholder='Select Account Type'>
                    <Option key='individual'>Individual</Option>
                    <Option key='company'>Company</Option>
                    <Option key='personal_checking'>PERSONAL_CHECKING</Option>
                  </Select>
                )}
              </Group>
            </Form.Item>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ width: '48%' }}>
            <Form.Item style={formItemStyle}>
              {getFieldDecorator('accountNo', {
                rules: [
                  { required: true, message: 'Please Enter You Bank Account Number' }
                ]
              })(
                <Input
                  addonBefore='Account Number'
                  style={{ width: '100%' }}
                  placeholder='e.g 000123456789'
                />
              )}
            </Form.Item>
          </div>
          <div style={{ width: '48%' }}>
            <Form.Item style={formItemStyle}>
              {getFieldDecorator('phoneNo', {
                rules: [
                  { required: true, message: 'Please Enter Your Phone Number associated with Bank Account' }
                ]
              })(
                <Input
                  addonBefore='Phone Number'
                  style={{ width: '100%' }}
                  placeholder='e.g 000123456789'
                />
              )}
            </Form.Item>
          </div>
        </div>
      </Form>
    </Modal>
  )
}

const wrappedBankAccount = Form.create({ name: 'receivingForm' })(BankAccountModal);

export default wrappedBankAccount;