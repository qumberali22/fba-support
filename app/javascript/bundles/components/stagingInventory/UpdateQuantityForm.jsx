import React from 'react'
import { Button, Form, InputNumber } from 'antd';

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 14 },
};

const buttonLayout = {
  wrapperCol: { span: 14, offset: 6 },
};

const UpdateQuantityForm = ({ form }) => {
  const { getFieldDecorator } = form;
  return (
    <Form
      {...formItemLayout}
      layout="horizontal"
    >
      <Form.Item label="Update Quantity">
        {getFieldDecorator('qty')(
          <InputNumber
            style={{ minWidth: '200px' }}
            format='LL'
            placeholder='Update Quantity'
          />
        )}
      </Form.Item>
      <Form.Item {...buttonLayout}>
        <Button type="primary">Update Quantity</Button>
      </Form.Item>
    </Form>
  )
};

const wrappedUpdateQuantityForm = Form.create({ name: 'updateQuantityForm' })(UpdateQuantityForm);

export default wrappedUpdateQuantityForm;