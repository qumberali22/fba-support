import React from "react";
import { Row, Col, Input, Typography, Button, Modal, Form, Select, Divider } from 'antd';
const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

import { round } from 'lodash';
import { WAREHOUSE } from '../../constants/aoStatus';

class StrandedOrderModal extends React.Component {
  state = {
    formData: {
      purchaseOrderId: '',
      ssId: '',
      sourceOrderId: '',
      customerName: '',
      warehouseId: WAREHOUSE[this.props.currentUser.id],
      note: ''
    },
    formValidation: true
  }

  handleSubmitForStranded = (e) => {
    e.preventDefault();
    const { form, markStranded, closeStrandedModal } = this.props;
    const { formData } = this.state;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        markStranded({...formData});
        closeStrandedModal();
      }
    });
  }

  handleOnChange = (value, key) => {
    if (['purchaseOrderId', 'ssId', 'sourceOrderId', 'customerName'].includes(key)) {
      if (value) this.setState({formValidation: false})
      else this.setState({formValidation: true})
    }
    const { formData } = this.state;
    const newFormData = { ...formData, [key]: value }
    this.setState({ formData: newFormData });
  }

  renderStrandedOrderForm = () => {
    const { fetching, form, currentUser } = this.props;
    const { formValidation } = this.state;
    const { getFieldDecorator } = form;
    const { id: saleSupportUserId } = currentUser || {};

    return (
      <div style={{ textAlign: 'center' }}>
        <Form layout='vertical'>
          <Row>
            <Text strong>Please input order related information you have, make sure input at least one field.</Text>
          </Row>
          <Divider />
          <Row gutter={24} style={{ height: '90px'}}>
            <Col span={12}>
              <Form.Item label="Purchase Order Id">
                {getFieldDecorator('purchaseOrderId', {
                  rules: [
                    {
                      required: formValidation,
                      type: 'string',
                      message: 'Invalid Purchase Order Id'
                    },
                  ],
                })(
                  <Input onChange={e => this.handleOnChange(e.target.value, 'purchaseOrderId')} />
                )}
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="ssId">
                {getFieldDecorator('ssId', {
                  rules: [
                    {
                      required: formValidation,
                      type: 'string',
                      message: 'Invalid ssId'
                    },
                  ],
                })(
                  <Input onChange={e => this.handleOnChange(e.target.value, 'ssId')} />
                )}
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24} style={{ height: '90px'}}>
            <Col span={12}>
              <Form.Item label="Source Order Id">
                {getFieldDecorator('sourceOrderId', {
                  rules: [
                    {
                      required: formValidation,
                      type: 'string',
                      message: 'Invalid Source Order Id'
                    },
                  ],
                })(
                  <Input onChange={e => this.handleOnChange(e.target.value, 'sourceOrderId')} style={{ width: "100%" }} />
                )}
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Customer Name">
                {getFieldDecorator('customerName', {
                  rules: [
                    {
                      required: formValidation,
                      type: 'string',
                      message: 'Invalid Customer Name'
                    },
                  ],
                })(
                  <Input onChange={e => this.handleOnChange(e.target.value, 'customerName')} style={{ width: "100%" }} />
                )}
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item label="Note">
                {getFieldDecorator('note', {
                  rules: [
                    {
                      required: formValidation,
                      type: 'string',
                      message: 'Invalid Note'
                    },
                  ],
                })(
                  <TextArea
                    onChange={e => this.handleOnChange(e.target.value, 'note')}
                    style={{ width: "100%" }}
                    autoSize={{ minRows: 5, maxRows: 5 }}
                  />
                )}
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Stranded in Warehouse">
                {getFieldDecorator('warehouseId', {
                  initialValue: WAREHOUSE[saleSupportUserId],
                  rules: [
                    {
                      type: 'string',
                      max: 30,
                      message: 'Invalid Warehouse'
                    },
                  ],
                })(
                  <Select disabled={true} onChange={value => this.handleOnChange(value, 'warehouseId')}>
                    <Option value="1">Sales.Support Union</Option>
                    <Option value="4">Turning Point Logistics</Option>
                    <Option value="7">Mike warehouse</Option>
                    <Option value="9">Prep Center LA</Option>
                  </Select>
                )}
              </Form.Item>
            </Col>
          </Row>
          <Divider />
          <Row style={{ marginBottom: '-20px' }}>
            <Form.Item>
              <Button icon="save" size='large' htmlType="submit" loading={fetching} onClick={this.handleSubmitForStranded} type="primary">Mark Stranded</Button>
            </Form.Item>
          </Row>
        </Form>
      </div>
    );
  }

  cancelStrandedOrderModal = () => {
    this.setState({ isStrandedModalVisible: false });
  }

  render() {
    const { isStrandedModalVisible, closeStrandedModal } = this.props;
    return (
      <div>
        <Modal
          title="Mark Order as Stranded"
          visible={isStrandedModalVisible}
          style={{ width: '55%' }}
          bodyStyle={{ backgroundColor: "rgb(240, 242, 245)" }}
          width="55%"
          maskClosable={false}
          footer={null}
          destroyOnClose={true}
          onCancel={closeStrandedModal}
        >
          {
            this.renderStrandedOrderForm()
          }
        </Modal>
      </div>
    );
  }
}

const SOForm = Form.create({ name: 'va_form' })(StrandedOrderModal);
export default SOForm;
