import React from 'react'
import { Form, Select, InputNumber, Switch } from 'antd';
const { Option } = Select;

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 14 }
};

const NoneLabelItemLayout = {
  wrapperCol: { span: 14, offset: 6 }
};

const CreatePlanForm = ({ form, createNewShipment, selectedWorkOrderId, workOrders = [] }) => {
  const { warehouses = [] } = createNewShipment || {};
  const { getFieldDecorator } = form;
  const addressOptions = warehouses.map(({ id, title }) => (<Option key={id}>{title}</Option>));

  const workOrder = workOrders.find(({ id }) => id === selectedWorkOrderId);
  const { received_quantity: receivedQty } = workOrder || {};
  
  return (
    <Form
      {...formItemLayout}
      layout="horizontal"
    >
      <Form.Item label="Select Warehouse">
        {getFieldDecorator('warehouse',
          {
            rules: [
              { required: true, message: 'Select Warehouse' }
            ]
          })(
            <Select
              showSearch
              allowClear
              style={{ minWidth: '200px' }}
              placeholder='Select Warehouse'>
              {addressOptions}
            </Select>
          )}
      </Form.Item>
      <Form.Item label="Enter Quantity">
        {getFieldDecorator('qty',
          {
            rules: [
              { required: true, message: 'Enter Quantity' }
            ]
          })(
            <InputNumber
              min={1}
              max={receivedQty}
              style={{ minWidth: '200px' }}
              placeholder='Enter Quantity'
            />
          )}
      </Form.Item>
      <Form.Item {...NoneLabelItemLayout}>
        {getFieldDecorator('isSingle')(
            <Switch
              onChange
              checkedChildren="Create Sigle"
              unCheckedChildren="Create Multiple"
              style={{ width: '120px' }}
            />
          )}
      </Form.Item>
    </Form>
  )
};

const wrappedCreatePlanForm = Form.create({ name: 'createPlanForm' })(CreatePlanForm);

export default wrappedCreatePlanForm;