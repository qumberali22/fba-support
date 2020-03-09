import React, { Component, Fragment } from 'react'
import { Form, Select, InputNumber, Switch, Typography, Button, Input, Divider } from 'antd';

import AddWarehouseModel from './AddWarehouseModel';
const { Group } = Input;
const { Text, Title } = Typography;
const { Option } = Select;

const formItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 14 },
  layout: "horizontal",
  colon: false,
  hideRequiredMark: true
};

const formItemConfig = {
  style: { marginBottom: "0px" }
};

const myOwnDeliiveryCarrier = [
  'DHL_EXPRESS_USA_INC',
  'FEDERAL_EXPRESS_CORP',
  'UNITED_STATES_POSTAL_SERVICE',
  'UNITED_PARCEL_SERVICE_INC',
  'OTHER'
];

class CreatePlan extends Component {
  state = {
    isSingleShipment: true,
    isModalForCompanyAddressVisible: false,
    deliveredByAmazon: false
  }

  handleOnChange = ({ isSingleShipment, receivedQty, boxQty }) => {
    const { form, isCasePack } = this.props;
    const { setFields } = form;

    if (isCasePack) {
      const qty = isSingleShipment ? 1 : boxQty;
      setFields({
        boxQty: { value: qty }
      });
    } else {
      const qty = isSingleShipment ? 1 : receivedQty;
      setFields({
        looseQty: { value: qty }
      });
    }

    this.setState({ isSingleShipment });
  }

  handleOpenWarehouseModel = () => {
    this.setState({ isModalForCompanyAddressVisible: true });
  }

  handleCloseWarehouseModel = () => {
    this.setState({ isModalForCompanyAddressVisible: false });
  }

  completeFormItems = (getFieldDecorator, boxQty, caseQty) => {
    const { isSingleShipment } = this.state;
    return (
      <React.Fragment>
        <Form.Item label="Number of Box" {...formItemConfig}>
          {getFieldDecorator('boxQty',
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
        <Form.Item label="Bundles in a Box" {...formItemConfig}>
          <Text>{caseQty}</Text>
        </Form.Item>
      </React.Fragment>
    )
  }

  looseFormItems = (getFieldDecorator, receivedQty) => {
    const { isSingleShipment } = this.state;
    return (
      <Form.Item label="Enter Bundle Quantity" {...formItemConfig}>
        {getFieldDecorator('looseQty',
          {
            rules: [
              { required: true, message: 'Enter bundle quantity' }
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

  deliveredByMyOwnFormItems = (getFieldDecorator) => {
    const carrierOptions = myOwnDeliiveryCarrier.map((carrier, key) => <Option key={key}>{carrier}</Option>)
    return (
      <Form.Item label='Non Partnered LTL Parcel' {...formItemConfig}>
        {getFieldDecorator('method',
          {
            rules: [
              { required: true, message: 'Select Shipping Method' }
            ],
          })(
            <Select
              showSearch
              allowClear
              placeholder='Select Shipping Method'>
              {carrierOptions}
            </Select>
          )}
      </Form.Item>
    )
  }

  deliveredByAmazonFormItems = (getFieldDecorator) => {
    return (
      <Fragment>
        <Form.Item label='Non Partnered LTL Parcel' {...formItemConfig}>
          {getFieldDecorator('method',
            {
              rules: [
                { required: true, message: 'Select Shipping Method' }
              ],
            })(
              <Select
                showSearch
                allowClear
                placeholder='Select Shipping Method'>
                {carrierOptions}
              </Select>
            )}
        </Form.Item>
      </Fragment>
    )
  }

  render() {
    const { form, createNewShipment, isCasePack, selectedWorkOrder } = this.props;
    const { isSingleShipment, isModalForCompanyAddressVisible, deliveredByAmazon } = this.state;
    const { warehouses = [] } = createNewShipment || {};
    const { getFieldDecorator } = form;
    
    const addressOptions = warehouses.map(({ id, title }, key) => (<Option key={key} value={id}>{title}</Option>));
    const { id } = warehouses.find(({ default_address }) => default_address) || {};

    const {
      received_quantity: receivedQty,
      box_qty: boxQty,
      case_qty: caseQty
    } = selectedWorkOrder || {};

    return (
      <Fragment>
        <Form {...formItemLayout}>
          <Form.Item label="Select Warehouse" {...formItemConfig}>
            <Group>
              {getFieldDecorator('warehouse',
                {
                  rules: [
                    { required: true, message: 'Select Warehouse' }
                  ],
                  initialValue: id
                })(
                  <Select
                    showSearch
                    allowClear
                    style={{ minWidth: '200px', width: 'calc(100% - 73px)' }}
                    placeholder='Select Warehouse'>
                    {addressOptions}
                  </Select>
                )}
              <Button
                type="primary"
                onClick={this.handleOpenWarehouseModel}
                style={{ marginLeft: '10px' }}>
                Add
              </Button>
            </Group>
          </Form.Item>
          <Form.Item label="Shipment Type" {...formItemConfig}>
            {getFieldDecorator('isSingle')(
              <Switch
                onChange={(isSingleShipment) => this.handleOnChange({ isSingleShipment, receivedQty, boxQty })}
                defaultChecked={isSingleShipment}
                checkedChildren="Create Single"
                unCheckedChildren="Create Multiple"
                style={{ width: '120px' }}
              />
            )}
          </Form.Item>
          {
            isCasePack
              ? this.completeFormItems(getFieldDecorator, boxQty, caseQty)
              : this.looseFormItems(getFieldDecorator, receivedQty)
          }
          <Divider />
          <div style={{ textAlign: 'center', fontSize: 'large' }}>
            <Text
              strong={true}
              type='secondary'>
              Please add Transport Details
            </Text>
          </div>
          <Form.Item label='Shipping Method: ' {...formItemConfig}>
            LESS THAN TRUCKLOAD (I AM SHIPPING PALLETS)
          </Form.Item>
          <Form.Item label='Shipping Carrier' {...formItemConfig}>
            {getFieldDecorator('isDeliveredByAmazon')(
              <Switch
                checkedChildren="Delivery by Amazon"
                unCheckedChildren="Delivery by my Own"
                onChange={(isChecked) => this.setState({ deliveredByAmazon: isChecked })}
                style={{ width: '160px' }}
              />
            )}
          </Form.Item>
          {
            deliveredByAmazon
              ? ''
              : this.deliveredByMyOwnFormItems(getFieldDecorator)
          }
        </Form>

        <AddWarehouseModel
          warehousesProp={this.props}
          closeModalForCompanyAddress={this.handleCloseWarehouseModel}
          isModalForCompanyAddressVisible={isModalForCompanyAddressVisible}
        />
      </Fragment>
    );
  }
}

const wrappedCreatePlan = Form.create({ name: 'createPlanForm' })(CreatePlan);

export default wrappedCreatePlan;