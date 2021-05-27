import React from "react";
import { Row, Col, PageHeader, Pagination, Icon, Input, Divider, Tag, Button, Modal, Form, Select, Tooltip } from 'antd';
import states from '../../../../../constants/states';

const { Option } = Select;

class Grid extends React.Component {
  handleSubmitForCompanyAddress = (e) => {
    e.preventDefault();
    const { form, closeModalForVendorAddress, selectVendorAddress, saveVendorAddress, getVendorAddresses, vendorId } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { title, city, addressTwo, addressOne, zipcode, stateProvince, country } = values;
        saveVendorAddress({ vendorId, title, city, addressTwo, addressOne, zipcode, stateProvince, country }).then(() => {
          getVendorAddresses(vendorId).then(({ payload: addresses }) => {
            if (addresses && addresses.length) {
              const { id } = addresses.find(({ default_address }) => default_address);
              closeModalForVendorAddress();
              selectVendorAddress(id);
            } else {
              closeModalForVendorAddress();
            }
          });
        });
      }
    });
  }

  renderFormForAddresses = () => {
    const statesOptions = states.map(({ value, name }, index) => {
      return <Option value={value} key={index}>{name}</Option>;
    });
    const { fetching, form } = this.props;
    const { getFieldDecorator } = form;
    return (
      <div style={{ textAlign: 'center' }}>
        <Form layout='vertical'>
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item label="Name">
                {getFieldDecorator(`title`, {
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
                {getFieldDecorator('addressOne', {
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
            <Col span={14}>
              <Form.Item label="Address Line 2">
                {getFieldDecorator('addressTwo', {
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
            <Col span={10}>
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
            <Col span={8}>
              <Form.Item className="state-select" label="State/Province">
                {getFieldDecorator('stateProvince', {
                  rules: [
                    {
                      required: true,
                      message: 'Select a state/province'
                    },
                  ],
                })(
                  <Select
                    optionFilterProp='children'
                    getPopupContainer={trigger => trigger.parentNode}
                    showSearch
                  >
                    {statesOptions}
                  </Select>
                )}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Postal Code">
                {getFieldDecorator('zipcode', {
                  rules: [
                    {
                      required: true,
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
                  <Input disabled />
                )}
              </Form.Item>
            </Col>
          </Row>
          <Divider />
          <Row style={{ marginBottom: '-20px' }}>
            <Form.Item>
              <Button icon="save" size='large' htmlType="submit" loading={fetching} onClick={this.handleSubmitForCompanyAddress} type="primary">{fetching ? 'Saving' : 'Save'}</Button>
            </Form.Item>
          </Row>
        </Form>
      </div>
    );
  }

  renderModalForVendorAddress = () => {
    const { closeModalForVendorAddress, isModalForVendorAddressVisible } = this.props;
    return (
      <div>
        <Modal
          title='Create a New Vendor Address'
          visible={isModalForVendorAddressVisible}
          maskClosable={false}
          footer={null}
          bodyStyle={{ backgroundColor: "rgb(240, 242, 245)" }}
          width="55%"
          destroyOnClose={true}
          onCancel={() => closeModalForVendorAddress()}
        >
          {this.renderFormForAddresses()}
        </Modal>
      </div>
    );
  }

  render() {
    return (
      <div>
        {this.renderModalForVendorAddress()}
      </div>
    );
  }
}

const vendorAddressForm = Form.create({ name: 'vendor_address_form' })(Grid);
export default vendorAddressForm;
