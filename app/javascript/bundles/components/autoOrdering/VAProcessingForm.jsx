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
      const { setFieldsValue } = this.props.form;

      setFieldsValue({
        ...activeOrder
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
          const data = { ...values, orderId: activeOrder.orderId, orderItemId: activeOrder.id };
          markCompleted(data).then(() => {
            getOrders();
            this.cancelVAUpdate();
        });
        }
      }
    });
  }

  renderFormVA = () => {
    const statesOptions = STATES.map(({value, name}, index) => {
      return <Option value={value} key={index}>{name}</Option>;
    });
    const { fetching, form, activeOrder } = this.props;
    const { getFieldDecorator } = form;
    return (
      <div style={{ textAlign: 'center' }}>
        <Form layout='vertical'>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item label="Order Title">
                {getFieldDecorator('title', {
                    rules: [
                    {
                      required: true,
                      type: 'string',
                      max: 100,
                      message: 'Enter a Order Title'
                    },
                  ],
                })(
                  <Input />
                  )}
              </Form.Item>
            </Col>
            <Col span={12}>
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
                  <InputNumber style={{width: "100%"}} />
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
                  <InputNumber style={{width: "100%"}} />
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
                  <InputNumber style={{width: "100%"}} />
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
                  <InputNumber style={{width: "100%"}} />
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
                  <InputNumber style={{width: "100%"}} />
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
