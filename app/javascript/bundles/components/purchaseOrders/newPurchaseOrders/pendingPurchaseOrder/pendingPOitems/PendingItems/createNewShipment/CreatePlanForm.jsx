import React, { Component, Fragment } from 'react'
import { Form, Select, InputNumber, Switch, Typography, Input, Divider, Row, Col } from 'antd';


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
    isModalForCompanyAddressVisible: false,
    labelTypeOptions: ['SELLER LABEL', 'AMAZON LABEL ONLY', 'AMAZON LABEL PREFERRED']
  }

  handleOnChange = ({ isSingleShipment, boxQty, looseQty }) => {
    const { form, pendingPoItemsHash } = this.props;
    const { setFields } = form;

    if (pendingPoItemsHash?.switchValue) {
      const qty = isSingleShipment ? 1 : boxQty;
      setFields({
        numberOfBoxes: { value: qty }
      });
    } else {
      const qty = isSingleShipment ? 1 : looseQty;
      setFields({
        looseQty: { value: qty }
      });
    }

    this.setState({ isSingleShipment });
  }

  completeFormItems = (getFieldDecorator, boxQty, caseQty, options) => {
    const { isSingleShipment } = this.state;
    const { setLableType } = this.props;
    return (
      <React.Fragment>
        <Form.Item label="Number of Box" {...formItemConfig}>
          {getFieldDecorator('numberOfBoxes',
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
        <Form.Item label="Label Type" {...formItemConfig}>
          {getFieldDecorator('labelType',
            {
              rules: [
                { required: true, message: 'Select Label Types' }
              ],
            })(
              <Select
                getPopupContainer={trigger => trigger.parentNode}
                style={{ width: '20rem', marginRight: '0.2rem' }}
                placeholder="Labeling Type"
                optionFilterProp="label"
                allowClear
                showSearch
                onChange={(value) => setLableType(value)}
              >
                {options}
              </Select>
            )}
        </Form.Item>
      </React.Fragment>
    )
  }

  looseFormItems = (getFieldDecorator, receivedQty, options) => {
    const { isSingleShipment } = this.state;
    const { setLableType } = this.props;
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
        <Form.Item label="Label Type" {...formItemConfig}>
          {getFieldDecorator('labelType',
            {
              rules: [
                { required: true, message: 'Select Label Types' }
              ],
            })(
              <Select
                getPopupContainer={trigger => trigger.parentNode}
                style={{ width: '20rem', marginRight: '0.2rem' }}
                placeholder="Labeling Type"
                optionFilterProp="label"
                allowClear
                showSearch
                onChange={(value) => setLableType(value)}
              >
                {options}
              </Select>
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
              getPopupContainer={trigger => trigger.parentNode}
              allowClear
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
    const { form, selectedNode, pendingPoItemsHash, poItems, setLableType } = this.props;
    const { isSingleShipment, labelTypeOptions } = this.state;
    const { getFieldDecorator, getFieldValue } = form;
    const shippingMethod = getFieldValue('shippingMethod');
    const deliveredByAmazon = getFieldValue('isDeliveredByAmazon');

    const { data } = selectedNode || {};
    const { quantity_available_for_shipment, bundle_quantity, case_quantity, order_quantity } = data || {};

    const options = labelTypeOptions.map((type, index) => {
      return (<Option key={index} value={type} label={type}>{type}</Option>)
    })

    const caseQty = case_quantity / bundle_quantity;
    const boxQty = order_quantity / case_quantity;

    return (
      <Fragment>
        <Form {...formItemLayout}>
          <Form.Item label="Shipment Type" {...formItemConfig}>
            {getFieldDecorator('isSingle')(
              <Switch
                onChange={(isSingleShipment) => this.handleOnChange({
                  isSingleShipment,
                  boxQty,
                  looseQty: quantity_available_for_shipment
                })}
                defaultChecked={isSingleShipment}
                checkedChildren="Create Single"
                unCheckedChildren="Create Multiple"
                style={{ width: '120px' }}
              />
            )}
          </Form.Item>

          {
            pendingPoItemsHash?.switchValue
              ? this.completeFormItems(getFieldDecorator, boxQty, caseQty, options)
              : this.looseFormItems(getFieldDecorator, quantity_available_for_shipment, options)
          }

          {/* {
            pendingPoItemsHash?.switchValue ?
              <div >
                <Form.Item label="No. of Boxes" {...formItemConfig}>
                  {getFieldDecorator('numberOfBoxes',
                    {
                      rules: [
                        { required: true, message: 'Enter No. of Boxes' }
                      ],
                      initialValue: isSingleShipment ? 1 : order_quantity / case_quantity
                    })(
                      <InputNumber
                        min={1}
                        disabled={isSingleShipment}
                        max={quantity_available_for_shipment}
                        style={{ minWidth: '200px' }}
                        placeholder='Enter Quantity'
                      />
                    )}
                </Form.Item>
                <Form.Item label="Bundles in a Box" {...formItemConfig}>
                  {getFieldDecorator('bundlesInABox',
                    {
                      rules: [
                        { required: true, message: 'Enter Bundles in a Box' }
                      ],
                      initialValue: Math.ceil(case_quantity / bundle_quantity)
                    })(
                      <InputNumber
                        min={1}
                        disabled={isSingleShipment}
                        max={Math.ceil(case_quantity / bundle_quantity)}
                        style={{ minWidth: '200px' }}
                        placeholder='Enter Quantity'
                      />
                    )}
                </Form.Item>
                <Form.Item label="Label Type" {...formItemConfig}>
                  {getFieldDecorator('labelType',
                    {
                      rules: [
                        { required: true, message: 'Select Label Types' }
                      ],
                    })(
                      <Select
                        getPopupContainer={trigger => trigger.parentNode}
                        style={{ width: '20rem', marginRight: '0.2rem' }}
                        placeholder="Labeling Type"
                        optionFilterProp="label"
                        allowClear
                        showSearch
                        onChange={(value) => setLableType(value)}
                      >
                        {options}
                      </Select>
                    )}
                </Form.Item>
              </div>
              :
              <div>
                <Form.Item label="Enter No. Of Bundles" {...formItemConfig}>
                  {getFieldDecorator('looseQty',
                    {
                      rules: [
                        { required: true, message: 'Enter No. of Bundles' }
                      ],
                      initialValue: isSingleShipment ? 1 : quantity_available_for_shipment
                    })(
                      <InputNumber
                        min={1}
                        disabled={isSingleShipment}
                        max={quantity_available_for_shipment}
                        style={{ minWidth: '200px' }}
                        placeholder='Enter Quantity'
                      />
                    )}
                </Form.Item>
                <Form.Item label="Label Type" {...formItemConfig}>
                  {getFieldDecorator('labelType',
                    {
                      rules: [
                        { required: true, message: 'Select Label Types' }
                      ],
                    })(
                      <Select
                        getPopupContainer={trigger => trigger.parentNode}
                        style={{ width: '20rem', marginRight: '0.2rem' }}
                        placeholder="Labeling Type"
                        optionFilterProp="label"
                        allowClear
                        showSearch
                        onChange={(value) => setLableType(value)}
                      >
                        {options}
                      </Select>
                    )}
                </Form.Item>

              </div>
          } */}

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
                  allowClear
                  getPopupContainer={trigger => trigger.parentNode}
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
      </Fragment>
    );
  }
}

const wrappedCreatePlan = Form.create({ name: 'createPlanForm' })(CreatePlan);

export default wrappedCreatePlan;