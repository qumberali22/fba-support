import React, { Component, Fragment } from 'react'
import { Form, Select, InputNumber, Switch, Typography, Button, Input, Divider, Row, Col } from 'antd';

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
  'DHL_EXPRESS_USA_INC',
  'FEDERAL_EXPRESS_CORP',
  'UNITED_STATES_POSTAL_SERVICE',
  'UNITED_PARCEL_SERVICE_INC',
  'OTHER'
];

const amazonDeliveryCarrier = [
  'DHL_STANDARD',
  'UNITED_PARCEL_SERVICE_INC'
]

class TransportForm extends Component {
  state = {
    isSingleShipment: true
  }


  deliveredByMyOwnLTLFormItems = (getFieldDecorator) => {
    const carrierOptions = myOwnDeliveryCarrier.map((carrier) => <Option key={carrier}>{carrier}</Option>)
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
              placeholder='Select carrier'>
              {carrierOptions}
            </Select>
          )}
      </Form.Item>
    )
  }

  deliveredByAmazonSPFormItems = (getFieldDecorator) => {
    const carrierOptions = amazonDeliveryCarrier.map((carrier) => <Option key={carrier}>{carrier}</Option>)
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
    const { form } = this.props;
    const { getFieldDecorator, getFieldValue } = form;
    const shippingMethod = getFieldValue('shippingMethod');
    const deliveredByAmazon = getFieldValue('isDeliveredByAmazon');


    return (
      <Form {...formItemLayout}>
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
                allowClear
                style={{ minWidth: '200px', width: '100%' }}
                placeholder='Select shipping method'>
                <Option key="SP">SMALL PARCEL DELIVERY (I AM SHIPPING INDIVIDUAL BOXES)</Option>
                <Option key="LTL">LESS THAN TRUCKLOAD (I AM SHIPPING PALLETS)</Option>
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
    );
  }
}

const wrappedTransportForm = Form.create({ name: 'TransportForm' })(TransportForm);

export default wrappedTransportForm;