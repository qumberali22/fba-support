import React from "react";
import {
  Spin,
  Row,
  Col,
  PageHeader,
  Pagination,
  Icon,
  Input,
  InputNumber,
  Table,
  Tag,
  Button,
  Modal,
  Form,
  Select,
  Tooltip,
  Divider
} from "antd";
import { reduce } from "highcharts";
import { find, findIndex } from "lodash";
import { STATES } from "../../constants/vendors";
import { countries } from '../../constants/Countries';
import SuperSelect from '../customComponents/SuperSelect.jsx';

const { Option } = Select;

class AddressModal extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false,
      labelVisible: false,
      isAddressModalVisible: false,
      formFilled: false,
      selectedCountry: 'US'
    };
  }

  componentDidUpdate(prevProps) { }

  showModal = () => {
    this.setState({
      visible: true
    });
  };
  cancelAddressUpdate = () => {
    const { closeAddressModal } = this.props;
    this.setState({ selectedCountry: 'US' })
    closeAddressModal();
    this.props.form.resetFields();
  };
  handleOk = e => {
    this.setState({
      visible: false,
      selectedAddress: null
    });
  };

  handleCancel = e => {
    this.setState({
      visible: false,
      selectedAddress: null
    });
  };

  handleSubmitForCompanyAddress = e => {
    e.preventDefault();
    const { form, selectedAddress } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      const { updateAddress, addAddress, closeAddressModal } = this.props;

      if (!err) {
        if (selectedAddress) {
          const { title } = selectedAddress;
          updateAddress(title, values);
          this.props.form.resetFields();
          closeAddressModal();
        } else {
          addAddress(values);
          this.props.form.resetFields();
          closeAddressModal();
        }
      }
    });
  };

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

  renderFormForAddresses = selectedAddress => {
    const { getFieldDecorator } = this.props.form;
    const { isAddressModalVisible } = this.props;
    const statesOptions = STATES.map(({ value, name }, index) => {
      return (
        <Option value={value} key={index}>
          {name}
        </Option>
      );
    });

    const countryList = countries?.map(({ name, code }, index) => {
      let label = name;
      return (
        <Option key={code} value={code} label={label}>
          <div>{name}</div>
        </Option>
      );
    });

    return (
      <Modal
        title={
          selectedAddress
            ? `Edit Address -> ${selectedAddress.title}: `
            : "Add Address: "
        }
        visible={isAddressModalVisible}
        style={{ width: "55%" }}
        bodyStyle={{ backgroundColor: "rgb(240, 242, 245)" }}
        width="55%"
        maskClosable={false}
        footer={null}
        destroyOnClose={true}
        onCancel={this.cancelAddressUpdate}
      >
        <div style={{ textAlign: "center" }}>
          <Form layout="vertical">
            <Row gutter={24}>
              <Col span={24}>
                <Form.Item label="Name">
                  {getFieldDecorator("title", {
                    initialValue:
                      selectedAddress != null ? selectedAddress.title : null,
                    rules: [
                      {
                        required: true,
                        max: 180,
                        type: "string",
                        message: "Enter a valid address name"
                      }
                    ]
                  })(<Input />)}
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col>
                <Form.Item label="Address Line 1">
                  {getFieldDecorator("address_line_1", {
                    initialValue:
                      selectedAddress != null
                        ? selectedAddress.address_line_1
                        : null,
                    rules: [
                      {
                        required: true,
                        max: 180,
                        type: "string",
                        message: "Enter a valid addressLine 1"
                      }
                    ]
                  })(<Input />)}
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item label="Address Line 2">
                  {getFieldDecorator("address_line_2", {
                    initialValue:
                      selectedAddress != null
                        ? selectedAddress.address_line_2
                        : null,
                    rules: [
                      {
                        max: 180,
                        type: "string",
                        message: "Enter a valid addressLine 2",
                        required: false
                      }
                    ]
                  })(<Input />)}
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="City">
                  {getFieldDecorator("city", {
                    initialValue:
                      selectedAddress != null ? selectedAddress.city : null,
                    rules: [
                      {
                        required: true,
                        type: "string",
                        max: 60,
                        message: "Enter a valid city"
                      }
                    ]
                  })(<Input />)}
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col span={8}>
                <Form.Item className="state-select" label="State">
                  {getFieldDecorator("state_or_province", {
                    initialValue:
                      selectedAddress != null
                        ? selectedAddress.state_or_province
                        : null,
                    rules: [
                      {
                        required: true,
                        message: "Select a state/province"
                      }
                    ]
                  })(
                    this.state.selectedCountry?.includes('US') || this.state.selectedCountry?.includes('United States of America') ?
                      <Select optionFilterProp="children" showSearch getPopupContainer={trigger => trigger.parentNode}>
                        {statesOptions}
                      </Select> :
                      <Input />
                  )}
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Postal Code">
                  {getFieldDecorator("zipcode", {
                    initialValue:
                      selectedAddress != null ? selectedAddress.zipcode : null,
                    rules: [
                      {
                        required: true,
                        type: "string",
                        max: 65,
                        message: "Enter a valid zipcode"
                      }
                    ]
                  })(<Input />)}
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Country">
                  {getFieldDecorator("country", {
                    rules: [
                      {
                        required: true,
                        message: "Enter your country code"
                      }
                    ],
                    initialValue: "US"
                  })(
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
            <Row style={{ marginBottom: "-20px" }}>
              <Form.Item>
                <Button
                  icon="save"
                  size="large"
                  htmlType="submit"
                  onClick={this.handleSubmitForCompanyAddress}
                  type="primary"
                >
                  SAVE
                </Button>
                {this.state.labelVisible ? (
                  <span>
                    <label style={{ color: "red", marginLeft: "5px" }}>
                      All Fields are required
                    </label>
                  </span>
                ) : null}
              </Form.Item>
            </Row>
          </Form>
        </div>
      </Modal>
    );
  };

  renderModalForCompanyAddress = selectedAddress => {
    return <div>{this.renderFormForAddresses(selectedAddress)}</div>;
  };

  render() {
    const { selectedAddress, data } = this.props;
    return <div>{this.renderModalForCompanyAddress(selectedAddress)}</div>;
  }
}

const AddressForm = Form.create({ name: "company_address_form" })(AddressModal);
export default AddressForm;
