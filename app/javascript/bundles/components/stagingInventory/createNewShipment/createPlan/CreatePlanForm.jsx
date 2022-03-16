import React, { Component, Fragment } from 'react'
import { Form, Select, InputNumber, Switch, Typography, Button, Input, Divider, Row, Col } from 'antd';

import AddWarehouseModel from './AddWarehouseModel.jsx';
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

const ContactformItemLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 14 }
};

const formItemConfig = {
  style: { marginBottom: "0px" }
};

const myOwnDeliveryCarrier = [
  { key: 'DHL_EXPRESS_USA_INC', label: 'DHL' },
  { key: 'FEDERAL_EXPRESS_CORP', label: 'FedeX' },
  { key: 'UNITED_STATES_POSTAL_SERVICE', label: 'USPS' },
  { key: 'UNITED_PARCEL_SERVICE_INC', label: 'UPS' },
  { key: 'OTHER', label: 'OTHER' }
];

const amazonDeliveryCarrier = [
  { key: 'DHL_EXPRESS_USA_INC', label: 'DHL' },
  { key: 'UNITED_PARCEL_SERVICE_INC', label: 'UPS' }
]

class CreatePlan extends Component {
  state = {
    isSingleShipment: true,
    isModalForCompanyAddressVisible: false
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
      <React.Fragment>
        <Form.Item label="Enter No. Of Bundles" {...formItemConfig}>
          {getFieldDecorator('looseQty',
            {
              rules: [
                { required: true, message: 'Enter No. of Bundles' }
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
      </React.Fragment>
    )
  }

  deliveredByMyOwnLTLFormItems = (getFieldDecorator) => {
    const carrierOptions = myOwnDeliveryCarrier.map(({ key, label }) => <Option key={key}>{label}</Option>)
    return (
      <Form.Item label='Non Partnered LTL Parcel' {...formItemConfig}>
        {getFieldDecorator('carrier',
          {
            rules: [
              { required: true, message: 'Select carrier' }
            ],
          })(
            <Select
              showSearch
              allowClear
              getPopupContainer={trigger => trigger.parentNode}
              placeholder='Select carrier'>
              {carrierOptions}
            </Select>
          )}
      </Form.Item>
    )
  }

  deliveredByAmazonSPFormItems = (getFieldDecorator) => {
    const carrierOptions = amazonDeliveryCarrier.map(({ key, label }) => <Option key={key}>{label}</Option>)
    return (
      <Form.Item label='Partnered Small Parcel' {...formItemConfig}>
        {getFieldDecorator('carrier',
          {
            rules: [
              { required: true, message: 'Select carrier' }
            ],
          })(
            <Select
              showSearch
              allowClear
              getPopupContainer={trigger => trigger.parentNode}
              placeholder='Select carrier'>
              {carrierOptions}
            </Select>
          )}
      </Form.Item>
    )
  }

  deliveredByAmazonLTLFormItems = (getFieldDecorator) => {
    return (
      <Fragment>
        <div style={{ textAlign: 'center' }}>
          <Text
            strong={true}
            type='secondary'>
            Contact Info
            </Text>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'row'
          }}>
          <div style={{ width: '50%' }}>
            <Form.Item
              label='Name'
              labelCol={{ span: 3, offset: 8 }}
              wrapperCol={{ span: 13 }}
              style={{ marginBottom: '0px' }}>
              {getFieldDecorator('name',
                {
                  rules: [
                    { required: true, message: 'Enter Name' }
                  ]
                })(
                  <Input
                    style={{ width: '100%' }}
                    placeholder='Enter name'
                  />
                )}
            </Form.Item>
          </div>
          <div style={{ width: '50%' }}>
            <Form.Item
              label='Phone'
              labelCol={{ span: 3 }}
              wrapperCol={{ span: 13 }}
              style={{ marginBottom: '0px' }}>
              {getFieldDecorator('phone',
                {
                  rules: [
                    { required: true, message: 'Enter Phone number' }
                  ]
                })(
                  <Input
                    style={{ width: '100%' }}
                    placeholder='Enter phone number'
                  />
                )}
            </Form.Item>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'row'
          }}>
          <div style={{ width: '50%' }}>
            <Form.Item
              label='Email'
              labelCol={{ span: 3, offset: 8 }}
              wrapperCol={{ span: 13 }}
              style={{ marginBottom: '0px' }}>
              {getFieldDecorator('email',
                {
                  rules: [
                    { required: true, message: 'Enter email address' },
                    { type: 'email', message: 'Please enter valid email' }
                  ]
                })(
                  <Input
                    style={{ width: '100%' }}
                    placeholder='Enter email address'
                  />
                )}
            </Form.Item>
          </div>
          <div style={{ width: '50%' }}>
            <Form.Item
              label='Fax'
              labelCol={{ span: 3 }}
              wrapperCol={{ span: 13 }}
              style={{ marginBottom: '0px' }}>
              {getFieldDecorator('fax',
                {
                  rules: [
                    { required: true, message: 'Enter fax' }
                  ]
                })(
                  <Input
                    style={{ width: '100%' }}
                    placeholder='Enter fax'
                  />
                )}
            </Form.Item>
          </div>
        </div>
      </Fragment>
    )
  }

  render() {
    const { form, createNewShipment, isCasePack, selectedWorkOrder } = this.props;
    const { isSingleShipment, isModalForCompanyAddressVisible } = this.state;
    const { warehouses = [] } = createNewShipment || {};
    const { getFieldDecorator, getFieldValue } = form;
    const shippingMethod = getFieldValue('shippingMethod');
    const deliveredByAmazon = getFieldValue('isDeliveredByAmazon');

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
                    getPopupContainer={trigger => trigger.parentNode}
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
          <Form.Item label='Shipping Method' {...formItemConfig}>
            {getFieldDecorator('shippingMethod',
              {
                rules: [
                  { required: true, message: 'Select shipping method' }
                ]
              })(
                <Select
                  showSearch
                  getPopupContainer={trigger => trigger.parentNode}
                  allowClear
                  style={{ minWidth: '200px', width: '100%' }}
                  placeholder='Select shipping method'>
                  <Option key="SP">SP</Option>
                  <Option key="LTL">LTL</Option>
                </Select>
              )}
          </Form.Item>
          <Form.Item label='Shipping Carrier' {...formItemConfig}>
            {getFieldDecorator('isDeliveredByAmazon')(
              <Switch
                checkedChildren="Delivery by Amazon"
                unCheckedChildren="Delivery by my Own"
                style={{ width: '160px' }}
              />
            )}
          </Form.Item>
          {
            (!deliveredByAmazon)
            && this.deliveredByMyOwnLTLFormItems(getFieldDecorator)
          }
          {
            (deliveredByAmazon && shippingMethod === 'SP')
            && this.deliveredByAmazonSPFormItems(getFieldDecorator)
          }
          {
            (deliveredByAmazon && shippingMethod === 'LTL')
            && this.deliveredByAmazonLTLFormItems(getFieldDecorator)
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