import React from "react";
import { Row, Col, Input, Typography, InputNumber, Button, Modal, Form, Select, Divider, Card } from 'antd';
import { round } from 'lodash';

const { Text } = Typography;
const { Option } = Select;

class VAModal extends React.Component {
  state = {
    visible: true,
    formData: {
      cost: 0,
      quantity: 1,
      shippingCost: 0,
      promotions: 0,
      tax: 0,
      orderTotal: 0,
      creditCardNum: 0,
      sourceOrderId: '',
    },
    formFilled: false,
    selectedAddress: null,
    isVAModalVisible: false,
    isAddressModalVisible: true,
    warehouseAddress: {},
    highlightColor: '#e9f6fc',
  }

  componentDidMount() {
    const { getNearestWarehouse, activeOrder } = this.props;
    let { user: { loginEmail }, sourceOrderAddress, warehouseId } = activeOrder.order;
    let { supplierOrder } = activeOrder;
    let postalCode = sourceOrderAddress.postalCode.split("-")[0];
    if (!supplierOrder) {
      getNearestWarehouse(loginEmail, postalCode).then(({payload}) => {
        const { response } = payload;
        if (warehouseId) this.setState({warehouseAddress: response, selectedAddress: 'warehouse'});
        else this.setState({ warehouseAddress: response });
      })
    } else {
      const { cost = 0, creditCardNum = '', orderTotal = 0, promotions = 0, quantity = 0, shippingCost = 0, source = '', sourceOrderId = '', tax = 0 } = supplierOrder || {};
      let dataToUpdated = {
        isAddressModalVisible: false,
        formData: {
          cost,
          creditCardNum,
          promotions,
          quantity,
          shippingCost,
          source,
          sourceOrderId,
          tax,
          orderTotal
        }
      }
      if (warehouseId) dataToUpdated.selectedAddress = 'warehouse';
      else dataToUpdated.selectedAddress = 'customer';
      this.setState(dataToUpdated)
    }

  }

  componentDidUpdate(prevProps) {
    const { activeOrder } = this.props;
    const { formFilled, formData } = this.state;

    if (activeOrder && !formFilled) {
      const { form: { setFieldsValue } } = this.props;
      setFieldsValue({
        ...formData,
      });
      this.setState({
        formData: {
          ...formData,
        }
      })
      this.setState({ formFilled: true });
    }
  }

  handleSubmitForVA = (e) => {
    e.preventDefault();
    const { form, activeOrder, updateSupplierOrder } = this.props;
    const { warehouseId } = activeOrder.order;
    const { selectedAddress , warehouseAddress } = this.state;
    form.validateFieldsAndScroll((err, values) => {
      const { markCompleted, getOrders } = this.props;
      if (!err) {
        if (activeOrder) {
          const { order: { marketplaceOrderId }, sku, packagingFee, shippingFee } = activeOrder || {};
          let data = { ...values, orderId: activeOrder.orderId, title: activeOrder.title, orderItemId: activeOrder.id, marketplaceSource: activeOrder.marketplaceSource };
          if (selectedAddress === 'warehouse') {
            data.warehouseId = warehouseAddress.id
          } else if (warehouseId) {
            data = {
              ...data,
              warehouseId: null,
              isWarehouseRemoved: true
            }
          }
          let financialReportData = {
            order_id: marketplaceOrderId,
            seller_sku: sku
          };
          if (activeOrder.supplierOrderId) {
            financialReportData = {
              ...financialReportData,
              cost: values.orderTotal
            };
            updateSupplierOrder({id: activeOrder.supplierOrderId, ...values, financialReportData: { order_id: marketplaceOrderId, seller_sku: sku, cost: values.orderTotal } }).then(() => {
              getOrders();
              this.cancelVAUpdate();
            });
          } else {
            data = {
              ...data,
              financialReportData: {
                order_id: marketplaceOrderId,
                seller_sku: sku,
                packaging_fee: packagingFee || 0,
                shipping_fee: shippingFee || 0,
                cost: values.orderTotal
              }
            }
            markCompleted(data).then(() => {
              getOrders();
              this.cancelVAUpdate();
            });
          }
        }
      }
    });
  }
  handleOnChange = (e, key) => {
    const { setFieldsValue } = this.props.form;
    const { formData } = this.state;
    const newFormData = {...formData, [key]: e}
    this.setState({ formData: newFormData });
    const { cost, quantity, shippingCost, promotions, tax } = newFormData;
    const  orderTotal = cost + shippingCost + promotions + tax;
    setFieldsValue({ orderTotal });
  }
  renderFormVA = () => {
    const { fetching, form, activeOrder } = this.props;
    const { formData, selectedAddress } = this.state;
    const { getFieldDecorator } = form;
    const { price, shipping, tax, shippingFee, packagingFee = 2, order: { warehouseId } }= activeOrder;
    const priceWithTax = price + shipping + tax;
    const totalPrice = priceWithTax * 85 * 0.01;
    const twoStepFee = shippingFee + packagingFee;
    let maxPrice = totalPrice;
    if (selectedAddress === 'warehouse') {
      maxPrice = maxPrice  - twoStepFee;
    }
    return (
      <div style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px'}}>
          <Text style={{ width: '220px', fontSize: '14px', fontWeight: '600' }}>Maximum Orderable Price: {round(maxPrice,2)}</Text>
        </div>
        <Form layout='vertical'>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item label="Source">
              {getFieldDecorator('source', {
                    initialValue: "walmart",
                    rules: [
                    {
                      required: true,
                      type: 'string',
                      max: 30,
                      message: 'Invalid Source'
                    },
                  ],
                })(
                <Select>
                  <Option value="walmart">Walmart</Option>
                  <Option value="vitaminWorld">Vitamin World</Option>
                </Select>
              )}
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Source order Id">
                {getFieldDecorator('sourceOrderId', {
                    rules: [
                    {
                      required: true,
                      type: 'string',
                      max: 30,
                      message: 'Invalid Source order Id'
                    },
                  ],
                })(
                  <Input onChange={e => this.handleOnChange(e, 'sourceOrderId')}/>
                  )}
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={8}>
              <Form.Item label="Cost">
                {getFieldDecorator('cost', {
                    rules: [
                    {
                      required: true,
                      type: 'number',
                      message: 'Invalid Cost'
                    },
                  ],
                })(
                  <InputNumber onChange={e => this.handleOnChange(e, 'cost')} style={{width: "100%"}} />
                  )}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Shipping Cost">
                {getFieldDecorator('shippingCost', {
                    rules: [
                    {
                      required: true,
                      type: 'number',
                      message: 'Invalid Shipping Cost'
                    },
                  ],
                })(
                  <InputNumber onChange={e => this.handleOnChange(e, 'shippingCost')} style={{width: "100%"}} />
                  )}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Quantity">
                {getFieldDecorator('quantity', {
                    rules: [
                    {
                      required: true,
                      type: 'number',
                      message: 'Invalid Quantity'
                    },
                  ],
                })(
                  <InputNumber onChange={e => this.handleOnChange(e, 'quantity')} style={{width: "100%"}} />
                  )}
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={8}>
              <Form.Item label="Tax">
                {getFieldDecorator('tax', {
                    rules: [
                    {
                      required: true,
                      type: 'number',
                      message: 'Invalid Tax'
                    },
                  ],
                })(
                  <InputNumber onChange={e => this.handleOnChange(e, 'tax')} style={{width: "100%"}} />
                  )}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Promotions">
                {getFieldDecorator('promotions', {
                    rules: [
                    {
                      required: true,
                      type: 'number',
                      message: 'Invalid Promotion'
                    },
                  ],
                })(
                  <InputNumber onChange={e => this.handleOnChange(e, 'promotions')} style={{width: "100%"}} />
                  )}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Order Total">
                {getFieldDecorator('orderTotal', {
                    rules: [
                    {
                      required: true,
                      type: 'number',
                      message: 'Invalid Order Total'
                    },
                  ],
                })(
                  <InputNumber style={{width: "100%"}} />
                  )}
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item label="Last 4 of Credit Card">
                {getFieldDecorator('creditCardNum', {
                    rules: [
                    {
                      required: true,
                      type: 'string',
                      len: 4,
                      message: 'Invalid Credit Card Number'
                    },
                  ],
                })(
                  <Input onChange={e => this.handleOnChange(e, 'creditCardNum')} style={{width: "100%"}} />
                  )}
              </Form.Item>
            </Col>
          </Row>

          <Divider />
          <Row style={{ marginBottom: '-20px'}}>
            <Form.Item>
              <Button icon="save" size='large' htmlType="submit" loading={fetching} onClick={this.handleSubmitForVA} type="primary">Mark Fulfilled</Button>
            </Form.Item>
          </Row>
        </Form>
      </div>
    );
  }

  cancelVAUpdate = () => {
    const { closeVAModal } = this.props;
    closeVAModal();
    this.setState({ formFilled: false });
  }
  
  handleWarehouseChange = (id) => {
    if (id) {
      this.setState({selectedAddress: 'warehouse'});
    } else {
      this.setState({selectedAddress: 'customer'});
    }
  } 

  renderWarehouseForm = () => {
    const { activeOrder } = this.props;
    const { warehouseAddress, selectedAddress, highlightColor } = this.state;
    let { ssId } = activeOrder?.order || {};
    let { name, address1, address2, city, country, state, postalCode, phoneNo } = activeOrder?.order?.sourceOrderAddress || {};
    let { id: warehouseId, name: warehouseName, address1: warehouseAddress1, address2: warehouseAddress2, city: WarehouseCity, country: WarehouseCountry, state: WarehouseState, postalCode: WarehousePostalCode, phoneNo: WarehousePhoneNo } = warehouseAddress || {};
    
    return (
      <div>
        <Row style={{ marginBottom: '20px', marginLeft: '59px'}}>
          <Text strong>Select Two Step Warehouse Address if you want your order to process by warehouse:</Text>
        </Row>
        <Divider />
        <div style={{ textAlign: 'center', display: 'flex', justifyContent: 'space-around' }}>
          <Card 
            title="2-Step Warehouse Address"
            hoverable bordered={false}
            style={{ 
              width: 320,
              backgroundColor: `${selectedAddress === 'warehouse' ? highlightColor : ''}`
            }}
            onClick={() => this.handleWarehouseChange(warehouseId)}
          >
            <div style={{ display: 'grid', textAlign: 'initial' }}>
              <Text>First Name: {warehouseName ? name : "N/A"}</Text>
              <Text>Last Name: {warehouseName ? ssId ? ssId : "N/A" : "N/A"}</Text>
              <Text>Phone No: {WarehousePhoneNo || "N/A"}</Text>
              <Text>Address 1: {warehouseAddress1 || "N/A"}</Text>
              <Text>Address 2: {warehouseAddress2 || "N/A"}</Text>
              <Text>Postal Code: {WarehousePostalCode || "N/A"}</Text>
              <Text>City: {WarehouseCity || "N/A"}</Text>
              <Text>State: {WarehouseState || "N/A"}</Text>
              <Text>Country: {WarehouseCountry || "N/A"}</Text>
            </div>
          </Card>
          <Card
            title="Customer Address"
            hoverable bordered={false}
            style={{ 
              width: 320,
              backgroundColor: `${selectedAddress === 'customer' ? highlightColor : ''}`
            }}
            onClick={() => this.handleWarehouseChange(null)}
          >
            <div style={{ display: 'grid', textAlign: 'initial' }}>
              <Text>Name: {name || "N/A"}</Text>
              <Text>Phone No: {phoneNo.split(" ")[1] || "N/A"}</Text>
              <Text>Address 1: {address1 || "N/A"}</Text>
              <Text>Address 2: {address2 || "N/A"}</Text>
              <Text>Postal Code: {postalCode.split('-')[0] || "N/A"}</Text>
              <Text>City: {city || "N/A"}</Text>
              <Text>State: {state || "N/A"}</Text>
              <Text>Country: {country || "N/A"}</Text>
            </div>
          </Card>
        </div>
        <Divider />
        <Row style={{ alignItems: 'center', justifyContent: 'end' }}>
          <Button
            style={{ width: '100px', marginRight: '58px'}}
            icon="save"
            size='large'
            htmlType="submit"
            type="primary"
            disabled={!selectedAddress}
            onClick={() => this.setState({isAddressModalVisible: false})}
          >
            Next
          </Button>
        </Row>
      </div>
    )
  }

  renderModalForVA = () => {
    const { isVAModalVisible } = this.props;
    const { isAddressModalVisible } = this.state;
    return (
      <div>
        <Modal
          title="Mark Order Fulfilled by VA"
          visible={isVAModalVisible}
          style={{ width: '55%' }}
          bodyStyle={{ backgroundColor: "rgb(240, 242, 245)" }}
          width="55%"
          maskClosable={false}
          footer={null}
          destroyOnClose={true}
          onCancel={this.cancelVAUpdate}
        >
          {
            isAddressModalVisible ? this.renderWarehouseForm()
            : this.renderFormVA()
          }
        </Modal>
      </div>
    );
  }

  render() {
    return (
      <div>
        {this.renderModalForVA()}
      </div>
    );
  }
}

const VAForm = Form.create({ name: 'va_form' })(VAModal);
export default VAForm;
