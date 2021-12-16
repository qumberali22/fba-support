import React, { useState } from 'react';
import { Input, Modal, Form, Select, notification } from 'antd';
const { Group } = Input;
const { Option } = Select;

const formItemStyle = {
  marginBottom: '0px'
}

const stripe = Stripe(process.env.STRIPE_PUBLISHABLE_KEY);

const BankAccountModal = (props) => {
  const {
    form,
    isAddBankModalOpen,
    onClose,
    addBankAccountWithIntuit,
    getCardsForUser,
    current_user,
    getBankAccountToken,
    getUserCardsAndBanks,
    isClientCharge,

    onSuccess,
    allowOnSuccessFlag
  } = props || {};
  const [loading, setLoading] = useState(false);
  const { getFieldDecorator, validateFieldsAndScroll, resetFields } = form || {};
  const { id: userId } = current_user || {};

  const handleSubmitAccount = () => {
    validateFieldsAndScroll((err, values) => {
      if (err) return;
      setLoading(true);
      getBankAccountToken(values).then(({ payload }) => {
        const { token } = payload || {};
        if (token) {
          addBankAccountWithIntuit({ token, userId }).then(({ payload: { isAdded } = {} }) => {
            if (!isAdded) {
              setLoading(false);
              return;
            };
            if (allowOnSuccessFlag) {
              onSuccess();
            } else {
              isClientCharge ? getUserCardsAndBanks({ userId }) : getCardsForUser(userId);
            }
            setLoading(false);
            resetFields();
            onClose();
          })
        } else {
          setLoading(false)
          onClose();
        }
      }).catch((err) => {
        setLoading(false);
        onClose();
        console.log({ err })
      });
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
                    getPopupContainer={trigger => trigger.parentNode}
                    placeholder='Select Account Type'>
                    <Option key='business_checking'>BUSINESS_CHECKING</Option>
                    <Option key='business_savings'>BUSINESS_SAVINGS</Option>
                    <Option key='personal_saving'>PERSONAL_SAVINGS</Option>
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