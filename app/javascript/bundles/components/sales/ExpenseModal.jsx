import { Modal, Input, DatePicker, Select, Button, Form } from 'antd';
import React, { Fragment } from 'react';
const { Option } = Select;

const ExpenseModal = ({ openExpenseModal, closeExpenseModal, form }) => {
    const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;

    const validateIdentity = (rule, value, callback) => {
        if (!value || value < 0) {
            callback('Invalid Amount');
        } else {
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
            // onOk={handleSubmitNewStorage}
            cancelText="Cancel"
            onCancel={closeExpenseModal}
        >
            <Fragment>
                <Form>
                    <Form.Item>
                        {getFieldDecorator('amount', {
                            rules: [
                                { required: true, message: 'Enter Amount' },
                                { validator: validateIdentity }
                            ],
                        })(
                            <Input
                                style={{ width: '100%' }}
                                placeholder='Enter Amount ...'
                            />
                        )}
                    </Form.Item>
                    <Form.Item>
                        {getFieldDecorator('description', {
                            rules: [
                                { required: true, message: 'Add Description' },
                            ],
                        })(
                            <Input
                                style={{ width: '100%' }}
                                placeholder='Add Description ...'
                            />
                        )}
                    </Form.Item>
                    <Form.Item>
                        {getFieldDecorator('channel', {
                            initialValue: 'fba'
                        })(
                            <Select defaultValue="fba" style={{ width: '100%' }}>
                                <Option value="fba">FBA</Option>
                                <Option value="fbm">FBM</Option>
                            </Select>
                        )}
                    </Form.Item>
                    <Form.Item>
                        {getFieldDecorator('date', {
                            rules: [
                                { required: true, message: 'Select Date' },
                            ],
                        })(
                            <DatePicker
                                style={{ width: '100%' }}
                            />
                        )}
                    </Form.Item>
                </Form>
            </Fragment>
        </Modal>
    )
}

export default Form.create({ name: 'MiscellaneousExpensesForm' })(ExpenseModal);
