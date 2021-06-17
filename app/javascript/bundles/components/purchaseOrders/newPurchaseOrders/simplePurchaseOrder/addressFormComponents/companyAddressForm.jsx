import React from "react";
import { Drawer, Spin, Row, Col, PageHeader, Pagination, Icon, Input, Divider, Tag, Button, Modal, Form, Select, Tooltip } from 'antd';
import states from '../../../../../constants/states';

const { Option } = Select;

class Grid extends React.Component {
  handleSubmitForCompanyAddress = (e) => {
    e.preventDefault();
    const { form, selectCompanyAddress, saveCompanyAddress, getCompanyAddresses, company } = this.props;
    const { id: companyId } = company;
    form.validateFieldsAndScroll((err, values) => {
      const { closeModalForCompanyAddress } = this.props;
      if (!err) {
        const { title, city, addressTwo, addressOne, zipcode, stateProvince, country } = values;
        saveCompanyAddress({ companyId, title, city, addressTwo, addressOne, zipcode, stateProvince, country }).then(() => {
          getCompanyAddresses(companyId).then(({ payload: addresses }) => {
            if (addresses && addresses.length) {
              const { id } = addresses.find(({ default_address }) => default_address);
              closeModalForCompanyAddress();
              selectCompanyAddress(id);
            } else {
              closeModalForCompanyAddress();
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
                    showSearch
                    getPopupContainer={trigger => trigger.parentNode}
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

  renderModalForCompanyAddress = () => {
    const { closeModalForCompanyAddress, isModalForCompanyAddressVisible } = this.props;
    return (
      <div>
        <Modal
          title='Add new Company Address'
          visible={isModalForCompanyAddressVisible}
          maskClosable={false}
          footer={null}
          bodyStyle={{ backgroundColor: 'rgb(240, 242, 245)' }}
          width='55%'
          destroyOnClose={true}
          onCancel={() => closeModalForCompanyAddress()}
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

const companyAddressForm = Form.create({ name: 'company_address_form' })(Grid);
export default companyAddressForm;
