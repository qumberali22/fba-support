import React, { Component } from 'react'
import { Form, Select, InputNumber, Switch, Typography } from 'antd';
const { Text } = Typography;
const { Option } = Select;

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 14 },
  layout: "horizontal",
  colon: false,
  hideRequiredMark: true
};

const formItemConfig = {
  style: { marginBottom: "3px" }
};

class CreatePlan extends Component {
  state = {
    isSingleShipment: true
  }

  handleOnChange = ({ isSingleShipment, receivedQty }) => {
    const { form } = this.props;
    const { setFields } = form;
    
    const qty = isSingleShipment ? 1 : receivedQty;
    setFields({
      qty: { value: qty }
    });

    this.setState({ isSingleShipment });
  }

  completeFormItems = (getFieldDecorator, boxQty, caseQty) => {
    const { isSingleShipment } = this.state;
    return (
      <React.Fragment>
        <Form.Item label="Number of Boxes" {...formItemConfig}>
          {getFieldDecorator('qty',
            {
              rules: [
                { required: true, message: 'Enter Box Quantity' }
              ],
              initialValue: isSingleShipment ? 1 : boxQty
            })(
              <InputNumber
                min={1}
                disabled={isSingleShipment}
                max={boxQty}
                style={{ minWidth: '200px' }}
                placeholder='Enter Quantity'
              />
            )}
        </Form.Item>
        <Form.Item label="Case Quantity" {...formItemConfig}>
          <Text>{caseQty}</Text>
        </Form.Item>
      </React.Fragment>
    )
  }

  looseFormItems = (getFieldDecorator, receivedQty) => {
    const { isSingleShipment } = this.state;
    return (
      <Form.Item label="Enter Quantity" {...formItemConfig}>
        {getFieldDecorator('qty',
          {
            rules: [
              { required: true, message: 'Enter Box Quantity' }
            ],
            initialValue: isSingleShipment ? 1 : receivedQty
          })(
            <InputNumber
              min={1}
              disabled={isSingleShipment}
              max={receivedQty}
              style={{ minWidth: '200px' }}
              placeholder='Enter Quantity'
            />
          )}
      </Form.Item>
    )
  }

  render() {
    const { form, createNewShipment, selectedWorkOrderId, workOrders = [] } = this.props;
    const { isSingleShipment } = this.state;
    const { warehouses = [] } = createNewShipment || {};
    const { getFieldDecorator } = form;

    const addressOptions = warehouses.map(({ id, title }) => (<Option key={id}>{title}</Option>));
    const workOrder = workOrders.find(({ id }) => id === selectedWorkOrderId);
    const {
      received_quantity: receivedQty,
      loose_box: looseBox,
      box_qty: boxQty,
      case_qty: caseQty
    } = workOrder || {};

    return (
      <Form {...formItemLayout}>
        <Form.Item label="Select Warehouse" {...formItemConfig}>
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
        <Form.Item label="Shipment Type"{...formItemConfig}>
          {getFieldDecorator('isSingle')(
            <Switch
              onChange={(isSingleShipment) => this.handleOnChange({ isSingleShipment, receivedQty })}
              defaultChecked={isSingleShipment}
              checkedChildren="Create Sigle"
              unCheckedChildren="Create Multiple"
              style={{ width: '120px' }}
            />
          )}
        </Form.Item>
        {
          looseBox
            ? this.looseFormItems(getFieldDecorator, receivedQty)
            : this.completeFormItems(getFieldDecorator, boxQty, caseQty)
        }
      </Form>
    );
  }
}

const wrappedCreatePlan = Form.create({ name: 'createPlanForm' })(CreatePlan);

export default wrappedCreatePlan;