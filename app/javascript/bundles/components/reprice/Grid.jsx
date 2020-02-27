import PropTypes from 'prop-types';
import React from 'react';
import { Tooltip, Icon, PageHeader, Input, Row, Col, Select, Switch, Button, Form, Divider, Card } from 'antd';

const { Option } = Select;

class Grid extends React.Component {
  componentDidMount() {
    console.log('Mounting');
  }
  selectPeriod = (selectedPeriod) => {
    console.log({ selectedPeriod });
    
    // this.setState({
    //   selectedPeriod,
    //   yearValue: null,
    //   yearValueWithQuarter: null,
    //   quarterValue: 'q1',
    //   dailyValue: null,
    //   weeklyValue: null,
    //   defaultValueForMonth: null,
    //   monthlyValue: null
    // })
  }


  // prefixSelector = () => {
  //   const { getFieldDecorator } = this.props.form;
  //   return getFieldDecorator('prefix', {
  //     initialValue: '86',
  //   })(
  //     <Select style={{ width: 70 }}>
  //       <Option value="86">+86</Option>
  //       <Option value="87">+87</Option>
  //     </Select>,
  //   );
  // }

  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <div id='mainDivForRepriceModule' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Reprice'
          extra={[
              // <Input key='1' style={{ width: 200, float: 'right' }} onChange={this.setKeywordFilter} placeholder="Enter Keyword" />,
              // <Select
              //   key='23'
              //   showSearch
              //   allowClear={true}
              //   optionFilterProp='children'
              //   maxTagTextLength={10}
              //   style={{ width: '200px' }}
              //   placeholder="Search by Vendors"
              //   onChange={this.selectVendorFilter}>
              //   {vendorNamesList && vendorNamesList}
              // </Select>,
          ]}
        />
        <div style={{height:'calc(100% - 54px)', textAlign: 'center'}}>
          <Form>

            <Card
                style={{
                  // boxShadow: '0px -2px 3px',
                  margin: '5px',
                  borderRadius: '10px'
                }}
              >
              <Form.Item style={{ width: '250px' }} label="Strategy Name">
                {getFieldDecorator('name', {
                  rules: [
                    {
                      required: true,
                      message: 'Please input Strategy Name!',
                    }
                  ],
                })(<Input />)}
              </Form.Item>
            </Card>

            <Card
              style={{
                // boxShadow: '0px -2px 3px red',
                margin: '5px',
                borderRadius: '10px'
              }}
            >
              <h3>Competition</h3>
              <Divider />
              <div style={{ display: 'flex', flexDirection: 'row'}}>
                <Form.Item
                  style={{ width: '350px' }}
                  label={
                  <span>Competition Type&nbsp;
                    <Tooltip title='Select the type of offer you want to compete with:'>
                      <Icon type="question-circle" />
                    </Tooltip>
                  </span>}
                >
                  {getFieldDecorator('competitionType', {
                    initialValue: 'buyBoxThenLowest',
                    rules: [
                      { required: true, message: 'Please select your Competition Type!' },
                    ],
                  })(<Select
                      key='1'
                      onChange={this.selectPeriod}
                      showSearch
                      allowClear
                      optionFilterProp='children'
                    >
                      <Option value="onlyBuyBox">Only Buy Box</Option>
                      <Option value="onlyLowest">Only Lowest</Option>
                      <Option value="buyBoxThenLowest">Buy Box then Lowest</Option>
                    </Select>
                  )}
                </Form.Item>

                <Form.Item
                  style={{ width: '350px' }}
                  label={
                  <span>Choose Lowest Offer From&nbsp;
                    <Tooltip title='Choose the type of offers to compete with lowest offer'>
                      <Icon type="question-circle" />
                    </Tooltip>
                  </span>}
                >
                  {getFieldDecorator('lowestOfferFrom', {
                    initialValue: 'onlyFBA',
                    rules: [
                      { required: true, message: 'Please select lowest offer from any!' },
                    ],
                  })(<Select
                      key='1'
                      onChange={this.selectPeriod}
                      showSearch
                      allowClear
                      optionFilterProp='children'
                    >
                      <Option value="onlyFBA">Only FBA</Option>
                      <Option value="onlyFBM">Only FBM</Option>
                      <Option value="FBA then FBM">FBA then FBM</Option>
                      <Option value="FBM then FBA">FBM then FBA</Option>
                      <Option value="all">All</Option>
                    </Select>
                  )}
                </Form.Item>

              </div>
            </Card>

            <Card
              style={{
                // boxShadow: '0px -2px 3px blue',
                margin: '5px',
                borderRadius: '10px'
              }}
            >
              <h3>How To Compete Against Particular Competitor</h3>
              <Divider />
              <div style={{ display: 'flex', flexDirection: 'row'}}>
                <div style={{ display: 'flex', flexDirection: 'column', width: '50%'}}>
                  <Card
                    style={{
                      // boxShadow: '0px -1px 1px',
                      margin: '5px',
                      borderRadius: '10px'
                    }}
                  >
                    <span>Default Competitor&nbsp;
                      <Tooltip title='Compete Against All Competitors. Used When No Specific Competitor Behaviour Is Provided.'>
                        <Icon type="question-circle" />
                      </Tooltip>
                    </span>
                  </Card>

                  <Card
                    style={{
                      // boxShadow: '0px -1px 1px red',
                      margin: '5px',
                      borderRadius: '10px'
                    }}
                  >
                    <Switch
                      style={{
                        marginRight: '10px'
                      }}
                      key='2'
                      onChange={this.selectPeriod}
                    />
                    <span>Against Amazon Competitor&nbsp;
                      <Tooltip title='Compete Differently Against Amazon.'>
                        <Icon type="question-circle" />
                      </Tooltip>
                    </span>
                  </Card>

                  <Card
                    style={{
                      // boxShadow: '0px -1px 1px red',
                      margin: '5px',
                      borderRadius: '10px'
                    }}
                  >
                    <Switch
                      style={{
                        marginRight: '10px'
                      }}
                      key='2'
                      onChange={this.selectPeriod}
                    />
                    <span>Against FBA Competitor&nbsp;
                      <Tooltip title='Compete Differently Against FBA.'>
                        <Icon type="question-circle" />
                      </Tooltip>
                    </span>
                  </Card>

                  <Card
                    style={{
                      // boxShadow: '0px -1px 1px red',
                      margin: '5px',
                      borderRadius: '10px'
                    }}
                  >
                    <Switch
                      style={{
                        marginRight: '10px'
                      }}
                      key='2'
                      onChange={this.selectPeriod}
                    />
                    <span>Against FBM Competitor&nbsp;
                      <Tooltip title='Compete Differently Against FBM.'>
                        <Icon type="question-circle" />
                      </Tooltip>
                    </span>
                  </Card>

                </div>

                <div style={{ display: 'flex', flexDirection: 'colomn'}}>
                <Form.Item label={
                    <span>How to Reprice Against Competitor &nbsp;
                      <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competition.'>
                        <Icon type="question-circle" />
                      </Tooltip>
                    </span>
                }
                >
                  {getFieldDecorator('phone', {
                    rules: [{ message: 'Please input your phone number!' }],
                  })(
                  <Input
                    style={{ width: '100%', size:"small" }}
                    addonBefore={
                      getFieldDecorator('prefix', {
                        initialValue: '86',
                      })(
                        <Select style={{ width: 70 }}>
                          <Option value="86">+86</Option>
                          <Option value="87">+87</Option>
                        </Select>,
                      )
                    }
                    addonAfter={
                      getFieldDecorator('prefix', {
                        initialValue: '86',
                      })(
                        <Select style={{ width: 70 }}>
                          <Option value="86">+86</Option>
                          <Option value="87">+87</Option>
                        </Select>,
                      )
                    }
                  />
                  )}
                </Form.Item>
                </div>

              </div>
            </Card>
              {/* <Form.Item      Against FBA Competitor
                style={{ width: '250px' }}
                label={
                  <span>
                    Nickname&nbsp;
                    <Tooltip title="What do you want others to call you?">
                      <Icon type="question-circle-o" />
                    </Tooltip>
                  </span>
                }
              >
                {getFieldDecorator('nickname', {
                  rules: [{ required: true, message: 'Please input your nickname!', whitespace: true }],
                })(<Input />)}
              </Form.Item> */}
              

            {/* <Form.Item label="Phone Number">
              {getFieldDecorator('phone', {
                rules: [{ required: true, message: 'Please input your phone number!' }],
              })(<Input addonBefore={prefixSelector} style={{ width: '100%' }} />)}
            </Form.Item>
            <Form.Item label="Website">
              {getFieldDecorator('website', {
                rules: [{ required: true, message: 'Please input website!' }],
              })(
                <AutoComplete
                  dataSource={websiteOptions}
                  onChange={this.handleWebsiteChange}
                  placeholder="website"
                >
                  <Input />
                </AutoComplete>,
              )}
            </Form.Item>
            <Form.Item label="Captcha" extra="We must make sure that your are a human.">
              <Row gutter={8}>
                <Col span={12}>
                  {getFieldDecorator('captcha', {
                    rules: [{ required: true, message: 'Please input the captcha you got!' }],
                  })(<Input />)}
                </Col>
                <Col span={12}>
                  <Button>Get captcha</Button>
                </Col>
              </Row>
            </Form.Item>
            <Form.Item {...tailFormItemLayout}>
              {getFieldDecorator('agreement', {
                valuePropName: 'checked',
              })(
                <Checkbox>
                  I have read the <a href="">agreement</a>
                </Checkbox>,
              )}
            </Form.Item>
            <Form.Item {...tailFormItemLayout}>
              <Button type="primary" htmlType="submit">
                Register
              </Button>
            </Form.Item> */}
          </Form>
        </div>
      </div>
    );
  }
}


const WrappedForm = Form.create({ name: 'strategy' })(Grid);

export default WrappedForm;
