import React from "react";
import { Spin, Row, Col, PageHeader, Pagination, Icon, Input, InputNumber, Table, Tag, Button, Modal, Form, Select, Tooltip, Divider } from 'antd';
import { STATES } from '../../constants/vendors';

const { Option } = Select;

class VAModal extends React.Component {
  state = {
    visible: true,
    formFilled: false,
    selectedAddress: null,
    isVAModalVisible: false
  }

  componentDidMount() {
  }

  componentDidUpdate(prevProps) {
    const { activeOrder } = this.props;
    const { formFilled } = this.state;

    if (activeOrder && !formFilled) {
      const { form: { setFieldsValue }, activeOrder } = this.props;
      const cost = activeOrder.cost || 0;
      const shippingCost = activeOrder.shippingCost || 0;
      const quantity = activeOrder.quantity || 0;
      const tax = activeOrder.tax || 0;
      const promotions = activeOrder.promotions || 0;
      const  orderTotal = (cost * quantity) + shippingCost + promotions + tax;
      setFieldsValue({
        ...activeOrder,
        orderTotal
      });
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
  handleOnChange = (e) => {
    const { setFieldsValue, getFieldValue } = this.props.form;
    const cost = getFieldValue("cost") || 0;
    const shippingCost = getFieldValue("shippingCost") || 0;
    const quantity = getFieldValue("quantity") || 0;
    const tax = getFieldValue("tax") || 0;
    const promotions = getFieldValue("promotions") || 0;
    const  orderTotal = (cost * quantity) + shippingCost + promotions + tax;
    setFieldsValue({ orderTotal });
  }
  renderFormVA = () => {
    const { fetching, form, activeOrder } = this.props;
    const { getFieldDecorator } = form;
    return (
      <div style={{ textAlign: 'center' }}>
        <Form layout='vertical'>
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item label="Amazon order Id">
                {getFieldDecorator('amazonOrderId', {
                    rules: [
                    {
                      required: true,
                      type: 'string',
                      max: 30,
                      message: 'Invalid Amazon order Id'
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
                  <InputNumber onChange={this.handleOnChange} style={{width: "100%"}} />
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
                  <InputNumber onChange={this.handleOnChange} style={{width: "100%"}} />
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
                  <InputNumber onChange={this.handleOnChange} style={{width: "100%"}} />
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
                  <InputNumber onChange={this.handleOnChange} style={{width: "100%"}} />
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
                  <InputNumber onChange={this.handleOnChange} style={{width: "100%"}} />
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
          {this.renderFormVA()}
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
