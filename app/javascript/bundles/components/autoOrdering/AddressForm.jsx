import React from "react";
import { Spin, Row, Col, PageHeader, Pagination, Icon, Input, InputNumber, Table, Tag, Button, Modal, Form, Select, Tooltip, Divider } from 'antd';
import { STATES } from '../../constants/vendors';

const { Option } = Select;

class AddressModal extends React.Component {
  state = {
    visible: true,
    formFilled: false,
    selectedAddress: null,
    isAddressModalVisible: false
  }

  componentDidMount() {
  }

  componentDidUpdate(prevProps) {
    const { address } = this.props;
    const { formFilled } = this.state;

    if (address && !formFilled) {
      const { setFieldsValue } = this.props.form;

      setFieldsValue({
        ...address
      });

      this.setState({ formFilled: true });
    }
  }

  handleSubmitForCompanyAddress = (e) => {
    e.preventDefault();
    const { form, address } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      const { updateAddress, addAddress, getAddresses } = this.props;
      if (!err) {
        if (address) {
          updateAddress({ ...values, id: address.id }).then(() => {
            getAddresses();
            this.cancelAddressUpdate();
        });
        } else {
          addAddress(values).then(() => {
              getAddresses();
              this.cancelAddressUpdate();
          });
        }
      }
    });
  }

  renderFormForAddresses = () => {
    const statesOptions = STATES.map(({value, name}, index) => {
      return <Option value={value} key={index}>{name}</Option>;
    });
    const { fetching, form, address } = this.props;
    const { getFieldDecorator } = form;
    return (
      <div style={{ textAlign: 'center' }}>
        <Form layout='vertical'>
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item label="Address Title">
                {getFieldDecorator('title', {
                    rules: [
                    {
                      required: true,
                      max: 50,
                      type: 'string',
                      message: 'Enter a valid address name'
                    },
                  ],
                })(
                  <Input />
                )}
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item label="Address Line 1">
                {getFieldDecorator('addressLine1', {
                  rules: [
                    {
                      required: true,
                      max: 180,
                      type: 'string',
                      message: 'Enter a valid addressLine 1'
                    },
                  ],
                })(
                  <Input />
                )}
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item label="Address Line 2">
                {getFieldDecorator('addressLine2', {
                  rules: [
                    {
                      max: 60,
                      type: 'string',
                      message: 'Enter a valid addressLine 2',
                      required: false
                    },
                  ],
                })(
                  <Input />
                )}
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item label="City">
                {getFieldDecorator('city', {
                  rules: [
                    {
                      max: 60,
                      type: 'string',
                      message: 'Enter a valid City',
                      required: true
                    },
                  ],
                })(
                  <Input />
                )}
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Phone No">
                {getFieldDecorator('phoneNo', {
                  rules: [
                    {
                      required: true,
                      type: 'string',
                      max: 30,
                      message: 'Enter a valid Phone Number'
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
              <Form.Item className="state-select" label="State">
                {getFieldDecorator('state', {
                    rules: [
                    {
                      required: true,
                      message: 'Select a state/province'
                    },
                  ],
                })(
                  <Select
                    optionFilterProp='children'
                    showSearch
                  >
                    {statesOptions}
                  </Select>
                )}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Postal Code">
                {getFieldDecorator('zipCode', {
                    rules: [
                    {
                      required: false,
                      type: 'string',
                      max: 30,
                      message: 'Enter a valid postal code'
                    },
                  ],
                })(
                  <Input />
                  )}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Country">
                {getFieldDecorator('country', {
                    rules: [
                    {
                      required: true,
                      message: 'Enter your country code'
                    },
                  ],
                  initialValue: 'US'
                })(
                  <Select disabled>
                    <Option value={'US'} key={'US'}>United States</Option>
                  </Select>
                )}
              </Form.Item>
            </Col>
          </Row>
          <Divider />
          <Row style={{ marginBottom: '-20px'}}>
            <Form.Item>
              <Button icon="save" size='large' htmlType="submit" loading={fetching} onClick={this.handleSubmitForCompanyAddress} type="primary">{address ? 'Update' : 'Save'}</Button>
            </Form.Item>
          </Row>
        </Form>
      </div>
    );
  }

  cancelAddressUpdate = () => {
    const { closeAddressModal } = this.props;
    closeAddressModal();
    this.setState({ formFilled: false });
  }

  renderModalForCompanyAddress = () => {
    const { address, isAddressModalVisible } = this.props;
    return (
      <div>
        <Modal
          title={ address ? `Edit Address -> ${address.title}: ` : 'Add Address: '}
          visible={isAddressModalVisible}
          style={{ width: '55%' }}
          bodyStyle={{ backgroundColor: "rgb(240, 242, 245)" }}
          width="55%"
          maskClosable={false}
          footer={null}
          destroyOnClose={true}
          onCancel={this.cancelAddressUpdate}
        >
          {this.renderFormForAddresses()}
        </Modal>
      </div>
    );
  }

  render() {
    return (
      <div>
        {this.renderModalForCompanyAddress()}
      </div>
    );
  }
}

const AddressForm = Form.create({ name: 'company_address_form' })(AddressModal);
export default AddressForm;
