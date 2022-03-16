import { Modal, Input, DatePicker, Select, Form } from 'antd';
import React, { Fragment } from 'react';
import moment from 'moment';
const { Option } = Select;

const ExpenseModal = ({
  openExpenseModal,
  closeExpenseModal,
  form,
  createMiscellaneousExpense,
  getMiscellaneousExpenses
}) => {
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;

  const validateAmount = (rule, value, callback) => {
    if (!value || value < 0) {
      callback('Invalid Amount');
    } else {
      callback();
    }
  }

  const AddMiscellaneousExpense = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { description, amount, charged_at, channel } = values;
        const created_at = moment(charged_at).format('MMM, DD YYYY hh:mm:ss');
        createMiscellaneousExpense({
          description,
          amount,
          charged_at: created_at,
          channel
        })
          .then(({ success, message }) => {
            getMiscellaneousExpenses();
            closeExpenseModal();
          });
      }
    })
  };

  const validateDescription = (rule, value, callback) => {
    if (value && value.trim() === '') {
      callback('Empty Description not allowed');
    }
    else {
      callback();
    }

  }

  return (
    <Modal
      visible={openExpenseModal}
      destroyOnClose
      width='35%'
      title='Add Expense'
      destroyOnClose={true}
      closable={true}

      okText='Add'
      onOk={AddMiscellaneousExpense}
      cancelText='Cancel'
      onCancel={closeExpenseModal}
    >
      <Fragment>
        <Form>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('charged_at', {
              rules: [
                { required: true, message: 'Select Date' },
              ],
            })(
              <DatePicker style={{ width: '100%' }} />
            )}
          </Form.Item>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('description', {
              rules: [
                { required: true, message: 'Add Description' },
                { validator: validateDescription }
              ],
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Add Description ...' />
            )}
          </Form.Item>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('amount', {
              rules: [
                { required: true, message: 'Enter Amount' },
                { validator: validateAmount }
              ],
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Enter Amount ...'
                type='number' />
            )}
          </Form.Item>
          <Form.Item style={{ marginBottom: '2rem' }}>
            {getFieldDecorator('channel', {
              initialValue: 'FBA'
            })(
              <Select style={{ width: '100%' }}>
                <Option value="FBA">FBA</Option>
                <Option value="FBM">FBM</Option>
              </Select>
            )}
          </Form.Item>
        </Form>
      </Fragment>
    </Modal>
  )
}

export default Form.create({ name: 'MiscellaneousExpensesForm' })(ExpenseModal);
