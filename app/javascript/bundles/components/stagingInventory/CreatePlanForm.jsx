import React from 'react'
import { Button, Form, Select, Input } from 'antd';
const { Option } = Select;

const CreatePlanForm = ({ form }) => {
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
        <Form.Item label="Select Warehouse">
          {getFieldDecorator('warehouse')(
            <Select
              style={{ minWidth: '200px' }}
              format='LL'
              placeholder='Select Warehouse'
            />
          )}
        </Form.Item>
        <Form.Item label="Enter Quantity">
          {getFieldDecorator('qty')(
            <Input
              style={{ minWidth: '200px' }}
              format='LL'
              placeholder='Enter Quantity'
            />
          )}
        </Form.Item>
        <Form.Item {...buttonLayout}>
            <Button type="primary">Create Plan</Button>
        </Form.Item>
      </Form>
    )
  };
  
  const wrappedCreatePlanForm = Form.create({ name: 'createPlanForm' })(CreatePlanForm);

  export default wrappedCreatePlanForm;