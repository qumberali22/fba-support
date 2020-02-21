import React from "react";
import { Drawer, Spin, Row, Col, PageHeader, Pagination, Icon, Input, Table, Tag, Button, Modal, Form, Select, Tooltip } from 'antd';
import states from '../../../../../constants/states';

const { Option } = Select;

class Grid extends React.Component {
  handleSubmitForCompanyAddress = (e) => {
    e.preventDefault();
    const { form, selectCompanyAddress, saveCompanyAddress, getCompanyAddresses, companyId } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      const { closeModalForCompanyAddress } = this.props;
      if (!err) {
       const { title, city, addressTwo, addressOne, zipCode, stateProvince, country } = values;
       saveCompanyAddress({ companyId, title, city, addressTwo, addressOne, zipCode, stateProvince, country }).then(() => {
        getCompanyAddresses(companyId).then(({payload: addresses}) => {
          if (addresses && addresses.length){
            const { id } = addresses.find(({default_address}) => default_address);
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
    const statesOptions = states.map(({value, name}, index) => {
      return <Option value={value} key={index}>{name}</Option>;
    });
    const { fetching, form } = this.props;
    const { getFieldDecorator } = form;
    return (
      <div style={{textAlign: 'center'}}>
        <div>
          <Form layout='inline'>
            <Row>
              <Col span={12}>
                <Form.Item style={{width: '90%'}} label="Name">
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
              <Col span={12}>
                <Form.Item style={{width: '90%'}} label="City">
                  {getFieldDecorator(`city`, {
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
            <Row style={{marginTop:'20px'}}>
             <Col span={12}>
                <Form.Item style={{width: '90%'}} label="address Line 1">
                  {getFieldDecorator(`addressOne`, {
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
              <Col span={12}>
                <Form.Item style={{width: '90%'}} label="address Line 2">
                  {getFieldDecorator(`addressTwo`, {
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
            <Row style={{marginTop:'20px'}}>
              <Col span={12}>
                <Form.Item style={{width: '90%'}} label="State/Province">
                  {getFieldDecorator(`stateProvince`, {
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
              <Col span={12}>
                <Form.Item style={{width: '90%'}} label="Country code">
                  {getFieldDecorator(`country`, {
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
            </Row>
            <Row style={{marginTop:'20px'}}>
              <Col span={24}>
                <Form.Item style={{width: '70%'}} label="Postal Code">
                  {getFieldDecorator(`zipCode`, {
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
            </Row>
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

  renderModalForCompanyAddress = () => {
    const { closeModalForCompanyAddress, isModalForCompanyAddressVisible } = this.props;
    return (
      <div>
        <Modal
        title='Create a New Company Address'
        visible={isModalForCompanyAddressVisible}
        maskClosable={false}
        footer={null}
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
