import React from 'react'
import { Form, Select } from 'antd';
const { Option } = Select;

const ChoosePlanForm = ({ form, createNewShipment }) => {
  const { plans = [] } = createNewShipment || {};
  const { getFieldDecorator } = form;

  const planOptions = plans.map(({
    id,
    shipplan_id,
    destination_fulfillment_center_id
  }) => (
    <Option key={id}>{`${shipplan_id} - ${destination_fulfillment_center_id}`}</Option>
  ));

  const formItemLayout = {
    labelCol: { span: 6 },
    wrapperCol: { span: 14 },
  };

  return (
    <Form
      {...formItemLayout}
      layout="horizontal"
    >
      <Form.Item label="Select Destination">
        {getFieldDecorator('destination', {
          rules: [
            { required: true, message: 'Select destination' }
          ]
        })(
          <Select
            style={{ minWidth: '200px' }}
            format='LL'
            allowClear
            placeholder='Select Destination'>
            {planOptions}
          </Select>
        )}
      </Form.Item>
    </Form>
  )
};

const wrappedChoosePlanForm = Form.create({ name: 'choosePlanForm' })(ChoosePlanForm);

export default wrappedChoosePlanForm;