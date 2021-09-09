import { Modal, Input, DatePicker, Select, Button, Form } from 'antd';
import React, { Fragment } from 'react';
import { consoleReplay } from 'react-on-rails/node_package/lib/buildConsoleReplay';
const { Option } = Select;

// import { createMiscellaneousExpense } from '../../actions/sales';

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
                        alert('Successfully Created');
                        getMiscellaneousExpenses();
                    }).catch((err) => {
                        alert('Error    !!!!!!');
                    });
            } else {
                console.log({ err })
            }
        })
    };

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
            cancelText="Cancel"
            onCancel={closeExpenseModal}
        >
            <Fragment>
                <Form>
                    <Form.Item>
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
                    <Form.Item>
                        {getFieldDecorator('description', {
                            rules: [
                                { required: true, message: 'Add Description' },
                            ],
                        })(
                            <Input
                                style={{ width: '100%' }}
                                placeholder='Add Description ...' />
                        )}
                    </Form.Item>
                    <Form.Item>
                        {getFieldDecorator('channel', {
                            initialValue: 'fba'
                        })(
                            <Select style={{ width: '100%' }}>
                                <Option value="fba">FBA</Option>
                                <Option value="fbm">FBM</Option>
                            </Select>
                        )}
                    </Form.Item>
                    <Form.Item>
                        {getFieldDecorator('charged_at', {
                            rules: [
                                { required: true, message: 'Select Date' },
                            ],
                        })(
                            <DatePicker style={{ width: '100%' }} />
                        )}
                    </Form.Item>
                </Form>
            </Fragment>
        </Modal>
    )
}

export default Form.create({ name: 'MiscellaneousExpensesForm' })(ExpenseModal);
