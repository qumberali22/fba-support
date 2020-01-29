import React from 'react'
import { Button, Form, Select, Input } from 'antd';
const { Option } = Select;

const ChoosePlanForm = ({ form }) => {
    const { getFieldDecorator } = form;
    const formItemLayout = {
      labelCol: { span: 6 },
      wrapperCol: { span: 14 },
    };
  
    const buttonLayout = {
      wrapperCol: { span: 14, offset: 6 },
    };
  
    return (
      <Form
        {...formItemLayout}
        layout="horizontal"
      >
        <Form.Item label="Select Destination">
          {getFieldDecorator('destination')(
            <Select
              style={{ minWidth: '200px' }}
              format='LL'
              placeholder='Select Destination'
            />
          )}
        </Form.Item>
        <Form.Item label="Update Quantity">
          {getFieldDecorator('qty')(
            <Input
              style={{ minWidth: '200px' }}
              format='LL'
              placeholder='Update Quantity'
            />
          )}
        </Form.Item>
        <Form.Item {...buttonLayout}>
            <Button type="primary">Choose Plan</Button>
        </Form.Item>
      </Form>
    )
  };
  
  const wrappedChoosePlanForm = Form.create({ name: 'choosePlanForm' })(ChoosePlanForm);

  export default wrappedChoosePlanForm;