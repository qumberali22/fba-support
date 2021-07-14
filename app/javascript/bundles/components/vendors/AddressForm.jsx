import React from "react";
import { Spin, Row, Col, PageHeader, Pagination, Icon, Input, InputNumber, Table, Tag, Button, Modal, Form, Select, Tooltip, Divider } from 'antd';
import { STATES } from '../../constants/vendors';


import { countries } from '../../constants/Countries';
import SuperSelect from '../customComponents/SuperSelect';


const { Option } = Select;

class AddressModal extends React.Component {
  state = {
    visible: true,
    formFilled: false,
    selectedAddress: null,
    isAddressModalVisible: false,
    selectedCountry: 'US'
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
          updateAddress(title, values);
          this.setState({ formFilled: false });
        } else {
          addAddress(values)
          this.setState({ formFilled: false });
        }
      }
    });
  }

  selectCountryHandler = (selectedCountry) => {
    const { form } = this.props;
    const { setFieldsValue } = form;
    if (selectedCountry) {
      setFieldsValue({
        state_or_province: undefined
      });
      this.setState({ selectedCountry });
    }
  }

  renderFormForAddresses = () => {
    const statesOptions = STATES.map(({ value, name }, index) => {
      return <Option value={value} key={index}>{name}</Option>;
    });
    const { fetching, form } = this.props;
    const { getFieldDecorator } = form;

    const countryList = countries?.map(({ name, code }, index) => {
      let label = name;
      return (
        <Option key={code} value={code} label={label}>
          <div>{name}</div>
        </Option>
      );
    });

    return (
      <div style={{ textAlign: 'center' }}>
        <Form layout='vertical'>
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item label="Name">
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
            <Col span={14}>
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
              <Form.Item className="state-select" label="State">
                {getFieldDecorator('state_or_province', {
                  rules: [
                    {
                      required: true,
                      message: 'Select a state/province'
                    },
                  ],
                })(
                  this.state.selectedCountry?.includes('US') || this.state.selectedCountry?.includes('United States of America') ?
                    <Select optionFilterProp="children" showSearch getPopupContainer={trigger => trigger.parentNode}>
                      {statesOptions}
                    </Select> :
                    <Input />
                  // <Select
                  //   optionFilterProp='children'
                  //   getPopupContainer={trigger => trigger.parentNode}
                  //   showSearch
                  // >
                  //   {statesOptions}
                  // </Select>
                )}
              </Form.Item>
            </Col>
            <Col span={8}>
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
                  // <Select disabled getPopupContainer={trigger => trigger.parentNode}>
                  //   <Option value={'US'} key={'US'}>United States</Option>
                  // </Select>
                  <SuperSelect
                    key="super select"
                    showSearch
                    optionFilterProp='children'
                    maxTagCount={1}
                    maxTagTextLength={6}
                    allowClear
                    optionFilterProp='label'
                    style={{ width: '100%', marginRight: 3 }}
                    placeholder="Select a Country"
                    onChange={this.selectCountryHandler}
                    notFoundContent={
                      <div style={{ textAlign: 'center' }}>
                        Not Found
                      </div>
                    }
                  >
                    {countryList}
                  </SuperSelect>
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

  cancelAddressUpdate = () => {
    const { closeAddressModal } = this.props;
    closeAddressModal();
    this.setState({ formFilled: false, selectedCountry: 'US' });
  }

  renderModalForCompanyAddress = () => {
    const { address, isAddressModalVisible } = this.props;
    return (
      <div>
        <Modal
          title={address ? `Edit Address -> ${address.title}: ` : 'Add Address: '}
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