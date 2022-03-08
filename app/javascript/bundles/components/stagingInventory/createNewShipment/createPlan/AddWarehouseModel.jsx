import React from "react";
import { Row, Col, Input, Divider, Button, Modal, Form, Select } from 'antd';
import states from '../../../../constants/states';
import { countries } from '../../../../constants/Countries';
import SuperSelect from '../../../customComponents/SuperSelect.jsx';
const { Option } = Select;

class Grid extends React.Component {

  state = {
    selectedCountry: 'US'
  }

  handleSubmitForCompanyAddress = (e) => {
    e.preventDefault();
    const { warehousesProp, form } = this.props;
    const { saveCompanyAddress, getWarehouses, current_user } = warehousesProp || {};
    const companyId = current_user && current_user.company && current_user.company.id;

    form.validateFieldsAndScroll((err, values) => {
      const { closeModalForCompanyAddress } = this.props;
      if (!err) {
        const { title, city, addressTwo, addressOne, zipCode, stateProvince, country } = values;
        saveCompanyAddress({ companyId, title, city, addressTwo, addressOne, zipCode, stateProvince, country })
          .then(() => {
            getWarehouses({ companyId })
              .then(() => {
                closeModalForCompanyAddress()
              });
          });
      }
    });
  }

  selectCountryHandler = (selectedCountry) => {
    const { form } = this.props;
    const { setFieldsValue } = form;
    if (selectedCountry) {
      setFieldsValue({
        stateProvince: undefined
      });
      this.setState({ selectedCountry });
    }
  }

  renderFormForAddresses = () => {
    const statesOptions = states.map(({ value, name }, index) => {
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
                {getFieldDecorator('zipCode', {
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
  render() {
    const { closeModalForCompanyAddress, isModalForCompanyAddressVisible, warehousesProp } = this.props;
    const { createNewShipment } = warehousesProp || {};
    const { fetching } = createNewShipment || {};
    return (
      <Modal
        title='Create a New Company Address'
        visible={isModalForCompanyAddressVisible}
        maskClosable={false}
        confirmLoading={fetching}
        footer={null}
        bodyStyle={{ backgroundColor: 'rgb(240, 242, 245)' }}
        width='55%'
        destroyOnClose={true}
        onCancel={() => {
          this.setState({ selectedCountry: 'US' })
          return closeModalForCompanyAddress()
        }
        }
      >
        {this.renderFormForAddresses()}
      </Modal>
    );
  }
}

const wrappedAddWarehouse = Form.create({ name: 'addWarehouse' })(Grid);
export default wrappedAddWarehouse;