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
import { STATES } from '../../constants/vendors';

const { Option } = Select;

class AddressModal extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false,
      labelVisible: false,
      isAddressModalVisible: false,
      formFilled: false
    };
  }

  // componentWillUnmount() {
  //   this.props.forms.resetFields();
  // }

  componentDidUpdate(prevProps) {
    // const { selectedCompany } = this.props;
    // const { formFilled } = this.state;

    // if (selectedCompany && !formFilled) {
    //   const { setFieldsValue } = this.props.form;

    //   setFieldsValue({
    //     ...selectedCompany
    //   });

    //   this.setState({ formFilled: true });
    // }
  }

  showModal = () => {
    this.setState({
      visible: true
    });
  };
  cancelAddressUpdate = () => {
    const { closeAddressModal } = this.props;
    closeAddressModal();
    this.props.form.resetFields();
    // this.setState({ formFilled: false });
  }
  handleOk = e => {
    this.setState({
      visible: false,
      selectedCompany: null
    });
  };

  handleCancel = e => {
    this.setState({
      visible: false,
      selectedCompany: null
    });
  };
  
  handleSubmitForCompanyAddress = e => {

    e.preventDefault();
    const { form, selectedCompany } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      const { updateAddress, addAddress, closeAddressModal } = this.props;
      if (!err) {
        if (selectedCompany ) {
            const { title } = selectedCompany ;
            console.log("title and values::",title,values );
            updateAddress(title, values);
            this.props.form.resetFields();
            closeAddressModal();
            // this.setState({ formFilled: false });
        } else {
            addAddress(values);
            this.props.form.resetFields();
            closeAddressModal();
            // this.setState({ formFilled: false });
        }
      }
    });
    
    // e.preventDefault();
    // const { form, address, data, selectedCompany, companyName } = this.props;
    // form.validateFieldsAndScroll((err, values) => {
    //   var companyObj = {
    //     name: companyName,
    //     addresses_attributes: []
    //   };
      
    //   const { createCompany, getCompanies, updateCompany } = data;
    //   if (!err) {
    //     if (selectedCompany) {
    //       // var companyUpdateObj = {
    //       //   name: companyName,
    //       //   addresses_attributes: [
    //       //     {
    //       //       id: selectedCompany.id,
    //       //       title: values.title,
    //       //       address_line_1: values.address_line_1,
    //       //       address_line_2: values.address_line_2,
    //       //       city: values.city,
    //       //       zipcode: values.zipcode,
    //       //       state_or_province: values.state_or_province,
    //       //       country: values.country,
    //       //       default_address: null
    //       //     }
    //       //   ]
    //       // };
    //       const { title } = selectedCompany;
    //       this.updateAddress(title, selectedCompany);
    //       // updateCompany(
    //       //   selectedCompany.id,
    //       //   companyUpdateObj
    //       // ).then(() => {
    //       //   getCompanies();
    //       // });
    //       this.setState({ formFilled: false });
    //     } else {
    //       console.log("Values:",values);
    //       this.addAddress(values);
    //       // this.state.addresses_attributes.push(values);
    //       // companyObj.addresses_attributes.push(this.state.addresses_attributes);
    //       // console.log("companyObj:", companyObj);
    //       // createCompany(companyObj).then(() => {
    //       //   console.log("InCreateCompany:", companyObj);
    //       //   getCompanies();
    //       // });
    //     }
    //   } else {
    //     this.setState({
    //       labelVisible: true
    //     });
    //     setTimeout(() => {
    //       this.setState({
    //         labelVisible: false
    //       });
    //     }, 2000);
    //   }
    // });
    // this.props.form.resetFields();

  };
  renderFormForAddresses = selectedCompany => {
    // const statesOptions = STATES.map(({value, name}, index) => {
    //   return <Option value={value} key={index}>{name}</Option>;
    // });
    // const { fetching, form } = this.props;
    const { getFieldDecorator } = this.props.form;
    const { isAddressModalVisible } = this.props;
      const statesOptions = STATES.map(({value, name}, index) => {
        return <Option value={value} key={index}>{name}</Option>;
      });
    return (
      <Modal
        title={ selectedCompany ? `Edit Address -> ${selectedCompany.title}: ` : 'Add Address: '}
        visible={isAddressModalVisible}
        style={{ width: '55%' }}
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
                    selectedCompany != null ? selectedCompany.title : null,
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
                    selectedCompany != null
                      ? selectedCompany.address_line_1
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
                    selectedCompany != null
                      ? selectedCompany.address_line_2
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
                    selectedCompany != null ? selectedCompany.city : null,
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
              <Form.Item label="ZipCode">
                {getFieldDecorator("zipcode", {
                  initialValue:
                    selectedCompany != null ? selectedCompany.zipcode : null,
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
            {/* <Col span={6}>
              <Form.Item label="State">
                {getFieldDecorator("state_or_province", {
                  initialValue:
                    selectedCompany != null ? selectedCompany.state_or_province : null,
                  rules: [
                    {
                      required: true,
                      type: "string",
                      max: 65,
                      message: "Enter a valid state"
                    }
                  ]
                })(<Input />)}
              </Form.Item>
            </Col> */}
            <Col span={8}>
              <Form.Item className="state-select" label="State">
                {getFieldDecorator('state_or_province', {
                  initialValue:
                  selectedCompany != null ? selectedCompany.state_or_province : null,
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

  renderModalForCompanyAddress = selectedCompany => {
    // const { address, isAddressModalVisible } = this.props;
    return <div>{this.renderFormForAddresses(selectedCompany)}</div>;
  };

  render() {
    const { selectedCompany, data } = this.props;
    return <div>{this.renderModalForCompanyAddress(selectedCompany)}</div>;
  }
}

const AddressForm = Form.create({ name: "company_address_form" })(AddressModal);
export default AddressForm;
