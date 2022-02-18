import React from "react";
import { Spin, Row, Col, PageHeader, Pagination, Icon, Input, Typography, InputNumber, Table, Tag, Button, Modal, Form, Select, Tooltip, Divider, DatePicker } from 'antd';
const { Text } = Typography;
import { round } from 'lodash';
import { STATES } from '../../constants/vendors';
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
      userDeliveryDate: moment().utc(),
      trackingId: ''
    },
    formFilled: false,
    selectedAddress: null,
    isVAModalVisible: false
  }

  componentDidMount() {
  }

  componentDidUpdate(prevProps) {
    const { activeOrder, activeTab } = this.props;
    const { formFilled, formData } = this.state;

    if (activeOrder && !formFilled) {
      const { form: { setFieldsValue }, activeOrder } = this.props;
      const cost = activeOrder.cost || 0;
      const shippingCost = activeOrder.shippingCost || 0;
      const quantity = activeOrder.quantity || 0;
      const tax = activeOrder.tax || 0;
      const promotions = activeOrder.promotions || 0;
      const  orderTotal = (cost * quantity) + shippingCost + promotions + tax;
      if(activeTab === "Processed") {
        setFieldsValue({
          ...activeOrder,
          orderTotal
        });
        this.setState({
          formData: {
          ...formData,
          ...activeOrder,
          orderTotal
          }
        })
      } else {
        setFieldsValue({
          ...formData,
          orderTotal: 0
        });
        this.setState({
          formData: {
          ...formData,
          orderTotal: 0
          }
        })
      }
      this.setState({ formFilled: true });
    }
  }

  handleSubmitForVA = (e) => {
    e.preventDefault();
    const { form, activeOrder } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      const { markCompleted, getOrders } = this.props;
      if (!err) {
        if (activeOrder) {
          const data = { ...values, orderId: activeOrder.orderId, title: activeOrder.title, orderItemId: activeOrder.id };
          markCompleted(data).then(() => {
            getOrders();
            this.cancelVAUpdate();
        });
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
    const  orderTotal = (cost * quantity) + shippingCost + promotions + tax;
    setFieldsValue({ orderTotal });
  }
  renderFormVA = () => {
    const { fetching, form, activeOrder, suppliers: { setting }} = this.props;
    const { formData } = this.state;
    const { getFieldDecorator } = form;
    const { price, shipping, tax, shippingFee, packagingFee = 2} = activeOrder;
    const priceWithTax = (price * formData.quantity) + shipping + tax;
    const totalPrice = priceWithTax * 85 * 0.01;
    const maxPrice = totalPrice + (totalPrice * setting.lossThreshold * 0.01) - shippingFee - packagingFee;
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
                    initialValue: "amazon",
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
                  <Option value="amazon">Amazon</Option>
                  <Option value="homedepot">Homedepot</Option>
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
                  <Input />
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
            <Col span={8}>
              <Form.Item label="Tracking Id">
                {getFieldDecorator('trackingId', {
                    rules: [
                    {
                      required: true,
                      type: 'string',
                      message: 'Invalid Tracking Id'
                    },
                  ],
                })(
                  <Input onChange={e => this.handleOnChange(e, 'trackingId')} style={{width: "100%"}} />
                  )}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="User Delivery Date">
                {getFieldDecorator('userDeliveryDate', {
                    rules: [
                    {
                      required: true,
                      message: 'Invalid User Delivery Date',
                    },
                  ],
                })(
                  <DatePicker style={{width: "100%"}} format='YYYY/MM/DD' allowClear={false} disabledDate={(date) => date && date < moment().utc().startOf('day')} onChange={e => this.handleOnChange(e, 'userDeliveryDate')} />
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

  renderModalForVA = () => {
    const { isVAModalVisible } = this.props;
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
          { isVAModalVisible && this.renderFormVA()}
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
