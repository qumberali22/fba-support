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
      const { updateAddress, addAddress } = this.props;
      if (!err) {
        if (address) {
            const { title } = address;
            updateAddress(title, values).then(() => {
              this.setState({ formFilled: false });
            });
        } else {
            addAddress(values).then(() => {
              this.setState({ formFilled: false });
            });
        }
      }
    });
  }

  renderFormForAddresses = () => {
    const statesOptions = STATES.map(({value, name}, index) => {
      return <Option value={value} key={index}>{name}</Option>;
    });
    const { fetching, form } = this.props;
    const { getFieldDecorator } = form;
    return (
      <div style={{textAlign: 'center'}}>
        <div>
          <Form layout='vertical'>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item label="Title">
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
              <Col span={12}>
                <Form.Item label="City">
                  {getFieldDecorator('city', {
                      rules: [
                      {
                        required: true,
                        type: 'string',
                        max: 30,
                        message: 'Enter a valid city'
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
                  {getFieldDecorator('address_line_1', {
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
              <Col span={12}>
                <Form.Item label="Address Line 2">
                  {getFieldDecorator('address_line_2', {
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
              <Col span={12}>
                <Form.Item className="state-select" label="State/Province">
                  {getFieldDecorator('state_or_province', {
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
            </Row>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item label="Country code">
                  {getFieldDecorator('country', {
                      rules: [
                      {
                        required: true,
                        message: 'Enter your country code'
                      },
                    ],
                    initialValue: 'US'
                  })(
                    <Input disabled/>
                  )}
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Postal Code">
                  {getFieldDecorator('zipcode', {
                      rules: [
                      {
                        required: false,
                        type: 'string',
                        max: 30,
                        message: 'Enter a valid postal code'
                      },
                    ],
                  })(
                    <InputNumber style={{ width: '100%' }} />
                    )}
                </Form.Item>
              </Col>
            </Row>
            <Divider />
            <Row>
              <Form.Item>
                <Button htmlType="submit" loading={fetching} onClick={this.handleSubmitForCompanyAddress} type="primary">{fetching ? 'Saving' : 'Save'}</Button>
              </Form.Item>
            </Row>
          </Form>
        </div>
      </div>
    );
  }

  cancelAddressUpdate = () => {
    const { closeAddressModal } = this.props;
    closeAddressModal().then(() => {
      this.setState({ formFilled: false });
    });
  }

  renderModalForCompanyAddress = () => {
    const { address, isAddressModalVisible } = this.props;
    return (
      <div>
        <Modal
        title={ address ? `Edit Address -> ${address.title}` : 'Add New Address'}
        visible={isAddressModalVisible}
        style={{ width: '60%' }}
        width="60%"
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