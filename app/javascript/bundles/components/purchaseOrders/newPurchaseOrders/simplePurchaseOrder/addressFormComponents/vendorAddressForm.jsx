import React from "react";
import { Row, Col, PageHeader, Pagination, Icon, Input, Table, Tag, Button, Modal, Form, Select, Tooltip } from 'antd';
import states from '../../../../../constants/states';

const { Option } = Select;

class Grid extends React.Component {
  handleSubmitForCompanyAddress = (e) => {
    e.preventDefault();
    const { form, closeModalForVendorAddress, selectVendorAddress, saveVendorAddress, getVendorAddresses, vendorId } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
       const { title, city, addressTwo, addressOne, zipCode, stateProvince, country } = values;
       saveVendorAddress({ vendorId, title, city, addressTwo, addressOne, zipCode, stateProvince, country }).then(() => {
        getVendorAddresses(vendorId).then(({payload: addresses}) => {
          if (addresses && addresses.length){
            const { id } = addresses.find(({default_address}) => default_address);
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

  renderModalForVendorAddress = () => {
    const { closeModalForVendorAddress, isModalForVendorAddressVisible } = this.props;
    return (
      <div>
        <Modal
        title='Create a New Vendor Address'
        visible={isModalForVendorAddressVisible}
        maskClosable={false}
        footer={null}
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
