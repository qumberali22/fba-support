import PropTypes from 'prop-types';
import React from 'react';
import { Tooltip, Icon, PageHeader, Input, Row, Col, Select, Switch, Button, Form, Divider, Card, Empty } from 'antd';

const { Option } = Select;

class Grid extends React.Component {
  state = {
    competitorAmazonFlag: false,
    competitorFBAFlag: false,
    competitorFBMFlag: false,

    repricingFieldsInBuyboxWinnerSectionFlag: true,
    repricingFieldAnyBuyboxOfferFlag: false,
    repricingFieldNoBuyboxOfferFlag: true,
  }

  componentDidMount() {
    console.log('Mounting');
  }
  
  selectPeriod = (selectedPeriod) => {
    console.log({ selectedPeriod });
  }

  checkToShowRepricingFields = (option) => {
    // console.log({ option });
    if(option === 'noNeedToReprice') {
      this.setState({ repricingFieldsInBuyboxWinnerSectionFlag: false });
    } else {
      this.setState({ repricingFieldsInBuyboxWinnerSectionFlag: true });
    }
  }

  shouldShowRepricingFieldAnyBuyboxOffer = (option) => {
    // console.log({ option });
    if(option === 'noNeedToReprice' || option === 'matchPrice' || option === 'competeToHigherCompetition') {
      this.setState({ repricingFieldAnyBuyboxOfferFlag: false });
    } else {
      this.setState({ repricingFieldAnyBuyboxOfferFlag: true });
    }
  }

  shouldShowRepricingFieldNoBuyboxOffer = (option) => {
    console.log({ option });
    if(option === 'noNeedToReprice' || option === 'matchPrice' || option === 'competeToHigherCompetition') {
      this.setState({ repricingFieldNoBuyboxOfferFlag: false });
    } else {
      this.setState({ repricingFieldNoBuyboxOfferFlag: true });
    }
  }


  render() {
    const { getFieldDecorator } = this.props.form;

    return (
      <div id='mainDivForRepriceModule' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Reprice'
          extra={[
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
                {getFieldDecorator('strategyName', {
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
                <Card
                  style={{
                    width: '33%',
                    // boxShadow: '0px -2px 3px red',
                    margin: '5px',
                    // borderRadius: '10px',
                    border: 'none'
                  }}
                >              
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
                        optionFilterProp='children'
                      >
                        <Option value="onlyBuyBox">Only Buy Box</Option>
                        <Option value="onlyLowest">Only Lowest</Option>
                        <Option value="buyBoxThenLowest">Buy Box then Lowest</Option>
                      </Select>
                    )}
                  </Form.Item>
                </Card>
            
                <Card
                  style={{
                    width: '33%',
                    // boxShadow: '0px -2px 3px red',
                    margin: '5px',
                    // borderRadius: '10px',
                    border: 'none'
                  }}
                >
                  <Form.Item
                    style={{ width: '350px' }}
                    label={
                    <span>Choose Lowest Offer From&nbsp;
                      <Tooltip title='Choose the type of offers to compete with Buy Box offer'>
                        <Icon type="question-circle" />
                      </Tooltip>
                    </span>}
                  >
                    {getFieldDecorator('buyboxOfferFrom', {
                      initialValue: 'all',
                      rules: [
                        { required: true, message: 'Please select any offfer to compete with buybox!' },
                      ],
                    })(<Select
                        key='2'
                        onChange={this.selectPeriod}
                        showSearch
                        optionFilterProp='children'
                      >
                        <Option value="onlyFBA">Only FBA</Option>
                        <Option value="onlyFBM">Only FBM</Option>
                        <Option value="FBAThenFBM">FBA then FBM</Option>
                        <Option value="FBMThenFBA">FBM then FBA</Option>
                        <Option value="all">All</Option>
                      </Select>
                    )}
                  </Form.Item>
                </Card>
            
                <Card
                  style={{
                    width: '33%',
                    // boxShadow: '0px -2px 3px red',
                    margin: '5px',
                    // borderRadius: '10px',
                    border: 'none'
                  }}
                >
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
                        { required: true, message: 'Please select any lowest offer!' },
                      ],
                    })(<Select
                        key='3'
                        onChange={this.selectPeriod}
                        showSearch
                        optionFilterProp='children'
                      >
                        <Option value="onlyFBA">Only FBA</Option>
                        <Option value="onlyFBM">Only FBM</Option>
                        <Option value="FBAThenFBM">FBA then FBM</Option>
                        <Option value="FBMThenFBA">FBM then FBA</Option>
                        <Option value="all">All</Option>
                      </Select>
                    )}
                  </Form.Item>
                </Card>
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

              <div style={{ display: 'flex', flexDirection: 'column'}}>
                <div style={{ display: 'flex', flexDirection: 'row' }}>
                  <Card
                    style={{
                      width: '50%',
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
                    bodyStyle={{
                      padding: '0px 10px'
                    }}
                    style={{
                      width: '50%',
                      // boxShadow: '0px -1px 1px red',
                      margin: '5px',
                      borderRadius: '10px'
                    }}
                  >
                    <Form.Item
                      colon={false}
                      labelCol= {{
                        xs: { span: 24 },
                        sm: { span: 9 },
                      }}
                      wrapperCol= {{
                        xs: { span: 24 },
                        sm: { span: 15 },
                      }}
                      label={
                        <span>How to Reprice Against Competitor &nbsp;
                          <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competition.'>
                            <Icon type="question-circle" />
                          </Tooltip>
                        </span>
                    }
                    >
                      {getFieldDecorator('defaultRepricingValue', {
                        rules: [
                          { message: 'Please input a Valid price!' }
                        ],
                        initialValue: 0.01
                      })(
                      <Input
                        type='number'
                        style={{ width: '90%', size:"small" }}
                        addonBefore={
                          getFieldDecorator('defaultRepricingStrategy', {
                            initialValue: 'subtractFromPrice',
                          })(
                            <Select style={{ width: '170px' }}>
                              <Option value='addToPrice'>Add to Price</Option>
                              <Option value='subtractFromPrice'>Subtract from Price</Option>
                              <Option value='matchPrice'>Match Price</Option>
                            </Select>,
                          )
                        }
                        addonAfter={
                          getFieldDecorator('defaultRepricingUnit', {
                            initialValue: '$',
                          })(
                            <Select style={{ width: 70 }}>
                              <Option value='$'>$</Option>
                              <Option value='%'>%</Option>
                            </Select>,
                          )
                        }
                      />
                      )}
                    </Form.Item>
                  </Card>
                </div>

                <div style={{ display: 'flex', flexDirection: 'row' }}>
                  <Card
                    style={{
                      width: '50%',
                      // boxShadow: '0px -1px 1px red',
                      margin: '5px',
                      borderRadius: '10px'
                    }}
                  >
                    <Switch
                      style={{
                        marginRight: '10px'
                      }}
                      key='4'
                      onChange={(show) => this.setState({ competitorAmazonFlag: show })}
                    />
                    <span>Against Amazon Competitor&nbsp;
                      <Tooltip title='Compete Differently Against Amazon.'>
                        <Icon type="question-circle" />
                      </Tooltip>
                    </span>
                  </Card>
                  {this.state.competitorAmazonFlag ?
                    <Card
                      bodyStyle={{
                        padding: '0px 10px'
                      }}
                      style={{
                        width: '50%',
                        // boxShadow: '0px -1px 1px red',
                        margin: '5px',
                        borderRadius: '10px'
                      }}
                    >
                      <Form.Item
                        colon={false}
                        labelCol= {{
                          xs: { span: 24 },
                          sm: { span: 9 },
                        }}
                        wrapperCol= {{
                          xs: { span: 24 },
                          sm: { span: 15 },
                        }}
                        label={
                          <span>How to Reprice Against Amazon &nbsp;
                            <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competitor Amazon.'>
                              <Icon type="question-circle" />
                            </Tooltip>
                          </span>
                      }
                      >
                        {getFieldDecorator('amazonRepricingValue', {
                          rules: [
                            { message: 'Please input a Valid price!' }
                          ],
                          initialValue: 0.01
                        })(
                        <Input
                          type='number'
                          style={{ width: '90%', size:"small" }}
                          addonBefore={
                            getFieldDecorator('amazonRepricingStrategy', {
                              initialValue: 'subtractFromPrice',
                            })(
                              <Select style={{ width: '170px' }}>
                                <Option value='addToPrice'>Add to Price</Option>
                                <Option value='subtractFromPrice'>Subtract from Price</Option>
                                <Option value='matchPrice'>Match Price</Option>
                              </Select>,
                            )
                          }
                          addonAfter={
                            getFieldDecorator('amazonRepricingUnit', {
                              initialValue: '$',
                            })(
                              <Select style={{ width: 70 }}>
                                <Option value='$'>$</Option>
                                <Option value='%'>%</Option>
                              </Select>,
                            )
                          }
                        />
                        )}
                      </Form.Item>
                    </Card>
                  : null }
                </div>

                <div style={{ display: 'flex', flexDirection: 'row' }}>
                  <Card
                    style={{
                      width: '50%',
                      // boxShadow: '0px -1px 1px red',
                      margin: '5px',
                      borderRadius: '10px'
                    }}
                  >
                    <Switch
                      style={{
                        marginRight: '10px'
                      }}
                      key='5'
                      onChange={(show) => this.setState({ competitorFBAFlag: show })}
                    />
                    <span>Against FBA Competitor&nbsp;
                      <Tooltip title='Compete Differently Against FBA.'>
                        <Icon type="question-circle" />
                      </Tooltip>
                    </span>
                  </Card>
                  {this.state.competitorFBAFlag ? 
                    <Card
                      bodyStyle={{
                        padding: '0px 10px'
                      }}
                      style={{
                        width: '50%',
                        // boxShadow: '0px -1px 1px red',
                        margin: '5px',
                        borderRadius: '10px'
                      }}
                    >
                      <Form.Item
                        colon={false}
                        labelCol= {{
                          xs: { span: 24 },
                          sm: { span: 9 },
                        }}
                        wrapperCol= {{
                          xs: { span: 24 },
                          sm: { span: 15 },
                        }}
                        label={
                          <span>How to Reprice Against FBA &nbsp;
                            <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competition.'>
                              <Icon type="question-circle" />
                            </Tooltip>
                          </span>
                      }
                      >
                        {getFieldDecorator('fbaRepricingValue', {
                          rules: [
                            { message: 'Please input a Valid price!' }
                          ],
                          initialValue: 0.01
                        })(
                        <Input
                          type='number'
                          style={{ width: '90%', size:"small" }}
                          addonBefore={
                            getFieldDecorator('fbaRepricingStrategy', {
                              initialValue: 'subtractFromPrice',
                            })(
                              <Select style={{ width: '170px' }}>
                                <Option value='addToPrice'>Add to Price</Option>
                                <Option value='subtractFromPrice'>Subtract from Price</Option>
                                <Option value='matchPrice'>Match Price</Option>
                              </Select>,
                            )
                          }
                          addonAfter={
                            getFieldDecorator('fbaRepricingUnit', {
                              initialValue: '$',
                            })(
                              <Select style={{ width: 70 }}>
                                <Option value='$'>$</Option>
                                <Option value='%'>%</Option>
                              </Select>,
                            )
                          }
                        />
                        )}
                      </Form.Item>
                    </Card>
                  : null }
                </div>

                <div style={{ display: 'flex', flexDirection: 'row' }}>
                  <Card
                    style={{
                      width: '50%',
                      // boxShadow: '0px -1px 1px red',
                      margin: '5px',
                      borderRadius: '10px'
                    }}
                  >
                    <Switch
                      style={{
                        marginRight: '10px'
                      }}
                      key='6'
                      onChange={(show) => this.setState({ competitorFBMFlag: show })}
                    />
                    <span>Against FBM Competitor&nbsp;
                      <Tooltip title='Compete Differently Against FBM.'>
                        <Icon type="question-circle" />
                      </Tooltip>
                    </span>
                  </Card>
                  {this.state.competitorFBMFlag ? 
                    <Card
                      bodyStyle={{
                        padding: '0px 10px'
                      }}
                      style={{
                        width: '50%',
                        // boxShadow: '0px -1px 1px red',
                        margin: '5px',
                        borderRadius: '10px'
                      }}
                    >
                      <Form.Item
                        colon={false}
                        labelCol= {{
                          xs: { span: 24 },
                          sm: { span: 9 },
                        }}
                        wrapperCol= {{
                          xs: { span: 24 },
                          sm: { span: 15 },
                        }}
                        label={
                          <span>How to Reprice Against FBM &nbsp;
                            <Tooltip title='Enter the dollar amount or percentage that will be used to reprice you against your competition.'>
                              <Icon type="question-circle" />
                            </Tooltip>
                          </span>
                      }
                      >
                        {getFieldDecorator('fbmRepricingValue', {
                          rules: [
                            { message: 'Please input a Valid price!' }
                          ],
                          initialValue: 0.01
                        })(
                        <Input
                          type='number'
                          style={{ width: '90%', size:"small" }}
                          addonBefore={
                            getFieldDecorator('fbmRepricingStrategy', {
                              initialValue: 'subtractFromPrice',
                            })(
                              <Select style={{ width: '170px' }}>
                                <Option value='addToPrice'>Add to Price</Option>
                                <Option value='subtractFromPrice'>Subtract from Price</Option>
                                <Option value='matchPrice'>Match Price</Option>
                              </Select>,
                            )
                          }
                          addonAfter={
                            getFieldDecorator('fbmRepricingUnit', {
                              initialValue: '$',
                            })(
                              <Select style={{ width: 70 }}>
                                <Option value='$'>$</Option>
                                <Option value='%'>%</Option>
                              </Select>,
                            )
                          }
                        />
                        )}
                      </Form.Item>
                    </Card>
                  : null }
                </div>
              </div>
            </Card>

            <Card
              style={{
                // boxShadow: '0px -2px 3px red',
                margin: '5px',
                borderRadius: '10px',
              }}
            >
              
              <h3>If You Are Buy Box Winner</h3>
              <Divider />

              <div style={{ display: 'flex', flexDirection: 'row'}}>

                <Card
                  style={{
                    width: '33%',
                    // boxShadow: '0px -2px 3px red',
                    margin: '5px',
                    // borderRadius: '10px',
                    border: 'none'
                  }}
                >                  
                  <Form.Item
                    // style={{ width: '250px' }}
                    label='Compete With'
                  >
                    {getFieldDecorator('competeWith', {
                      initialValue: 'all',
                      rules: [
                        { required: true, message: 'Please select any offfer to compete with buybox!' },
                      ],
                    })(<Select
                        key='7'
                        onChange={this.checkToShowRepricingFields}
                        showSearch
                        optionFilterProp='children'
                      >
                        <Option value="onlyFBA">Only FBA</Option>
                        <Option value="onlyFBM">Only FBM</Option>
                        <Option value="FBAThenFBM">FBA then FBM</Option>
                        <Option value="FBMThenFBA">FBM then FBA</Option>
                        <Option value="all">All</Option>
                        <Option value="noNeedToReprice">Don't Reprice</Option>
                      </Select>
                    )}
                  </Form.Item>
                </Card>

                {this.state.repricingFieldsInBuyboxWinnerSectionFlag ? 
                  <Card
                    style={{
                      width: '33%',
                      // boxShadow: '0px -2px 3px red',
                      margin: '5px',
                      // borderRadius: '10px',
                      border: 'none'
                    }}
                  >                  
                    <Form.Item
                      // style={{ width: '350px' }}
                      label='If Any Offer Below or Equal to Buy Box Price'
                    >
                      {getFieldDecorator('offerBelowEqualToBuyBoxStrategy', {
                        initialValue: 'noNeedToReprice',
                      })(
                        <Select
                          key='8'
                          onChange={this.shouldShowRepricingFieldAnyBuyboxOffer}
                          showSearch
                          optionFilterProp='children'
                        >
                          <Option value="addToPrice">Add to Price</Option>
                          <Option value="subtractFromPrice">Subtract from Price</Option>
                          <Option value="matchPrice">Match Price</Option>
                          <Option value="competeToHigherCompetition">
                            <span>Compete to Higher Competition&nbsp;
                              <Tooltip title='Compete to competition above your price using competitor settings.'>
                                <Icon type="question-circle" />
                              </Tooltip>
                            </span>
                          </Option>
                          <Option value="noNeedToReprice">Don't Reprice</Option>
                        </Select>
                      )}
                      
                      {this.state.repricingFieldAnyBuyboxOfferFlag ?
                        getFieldDecorator('offerBelowEqualToBuyBoxValue', {
                        rules: [
                          { message: 'Please input a Valid price!' }
                        ],
                        initialValue: 0.01
                      })(
                      <Input
                        type='number'
                        style={{ width: '90%', size:"small" }}
                        addonAfter={
                          getFieldDecorator('offerBelowEqualToBuyBoxUnit', {
                            initialValue: '$',
                          })(
                            <Select style={{ width: 70 }}>
                              <Option value='$'>$</Option>
                              <Option value='%'>%</Option>
                            </Select>,
                          )
                        }
                      />
                      ) : null}
                    </Form.Item>
                  </Card>                  
                  : null
                }

                {this.state.repricingFieldsInBuyboxWinnerSectionFlag ? 
                  <Card
                    style={{
                      width: '33%',
                      // boxShadow: '0px -2px 3px red',
                      margin: '5px',
                      // borderRadius: '10px',
                      border: 'none'
                    }}
                  >                  
                    <Form.Item
                      // style={{ width: '350px' }}
                      label='If No Offer Below or Equal to Buy Box Price'
                    >
                      {getFieldDecorator('noOfferBelowEqualToBuyBoxStrategy', {
                        initialValue: 'subtractFromPrice',
                      })(
                        <Select
                          key='9'
                          onChange={this.shouldShowRepricingFieldNoBuyboxOffer}
                          showSearch
                          optionFilterProp='children'
                        >
                          <Option value="addToPrice">Add to Price</Option>
                          <Option value="subtractFromPrice">Subtract from Price</Option>
                          <Option value="matchPrice">Match Price</Option>
                          <Option value="competeToHigherCompetition">
                            <span>Compete to Higher Competition&nbsp;
                              <Tooltip title='Compete to competition above your price using competitor settings.'>
                                <Icon type="question-circle" />
                              </Tooltip>
                            </span>
                          </Option>
                          <Option value="noNeedToReprice">Don't Reprice</Option>
                        </Select>
                      )}
                      
                      {this.state.repricingFieldNoBuyboxOfferFlag ?
                        getFieldDecorator('noOfferBelowEqualToBuyBoxValue', {
                        rules: [
                          { message: 'Please input a Valid price!' }
                        ],
                        initialValue: 0.01
                      })(
                      <Input
                        type='number'
                        style={{ width: '90%', size:"small" }}
                        addonAfter={
                          getFieldDecorator('noOfferBelowEqualToBuyBoxUnit', {
                            initialValue: '$',
                          })(
                            <Select style={{ width: 70 }}>
                              <Option value='$'>$</Option>
                              <Option value='%'>%</Option>
                            </Select>,
                          )
                        }
                      />
                      ) : null}
                    </Form.Item>
                  </Card>
                  : null
                }
              </div>
            </Card>
          
            <Card
              style={{
                // boxShadow: '0px -2px 3px red',
                margin: '5px',
                borderRadius: '10px',
              }}
            >
              
              <h3>Exclude Sellers</h3>
              <Divider />

              <div style={{ display: 'flex', flexDirection: 'row'}}>          

                <Form.Item
                  style={{ width: '33%' }}
                  label={
                  <span>If Seller Rating Less Than&nbsp;
                    <Tooltip title='Exclude Sellers with Rating Less Than Following:'>
                      <Icon type="question-circle" />
                    </Tooltip>
                  </span>}
                >
                  {getFieldDecorator('sellerRating', {
                    rules: [
                      { message: 'Please select' },
                    ],
                  })(
                    <Input
                      type='number'
                      style={{ width: '90%' }}
                      addonAfter={
                        <span>%</span>
                      }
                    />
                  )}
                </Form.Item>
                <Form.Item
                  style={{ width: '33%' }}
                  label={
                  <span>If Seller Feedback Count Less Than&nbsp;
                    <Tooltip title='Exclude Sellers with Feedback Rating Count Less Than Following'>
                      <Icon type="question-circle" />
                    </Tooltip>
                  </span>}
                >
                  {getFieldDecorator('sellerFeedbackCount', {
                    initialValue: 'all',
                    rules: [
                      { message: 'Please select!' },
                    ],
                  })(
                    <Input
                      type='number'
                      style={{ width: '90%' }}
                    />
                  )}
                </Form.Item>
                <Form.Item
                  style={{ width: '33%' }}
                  label={
                  <span>From Seller ID List &nbsp;
                    <Tooltip title="Enter the Seller ID's you dont want to compete with">
                      <Icon type="question-circle" />
                    </Tooltip>
                  </span>}
                >
                  {getFieldDecorator('sellerIdWantToCompeteWith', {
                    rules: [
                      { message: 'Please type!' },
                    ],
                  })(
                    <Input
                      type='text'
                      style={{ width: '90%' }}
                    />
                  )}
                </Form.Item>

              </div>

              <div style={{ display: 'flex', flexDirection: 'row'}}>          

                <Card
                  bodyStyle={{
                    padding: '8px'
                  }}
                  style={{
                    width: '33%',
                    // boxShadow: '0px -1px 1px red',
                    margin: '0 25px',
                    borderRadius: '10px'
                  }}
                >
                  <Form.Item
                    label={
                      <span>
                        If Amazon (amazon.com)
                      </span>
                    }
                  >
                    {getFieldDecorator('ifAmazon', {
                      rules: [
                        { message: 'Please type!' },
                      ],
                    })(
                      <Switch
                        style={{
                          marginRight: '10px'
                        }}
                        key='11'
                        // onChange={(show) => /*this.setState({ competitorAmazonFlag: show })*/}
                      />
                    )}
                  </Form.Item>
                </Card>                  
                <Card
                  bodyStyle={{
                    padding: '8px'
                  }}
                  style={{
                    width: '33%',
                    // boxShadow: '0px -1px 1px red',
                    margin: '0 25px',
                    borderRadius: '10px'
                  }}
                >
                  <Form.Item
                    label={
                      <span>
                        If Amazon Warehouse Deals
                      </span>
                    }
                  >
                    {getFieldDecorator('ifAmazon', {
                      rules: [
                        { message: 'Please type!' },
                      ],
                    })(
                      <Switch
                        style={{
                          marginRight: '10px'
                        }}
                        key='11'
                        // onChange={(show) => /*this.setState({ competitorAmazonFlag: show })*/}
                      />
                    )}
                  </Form.Item>
                </Card>                  
                <Card
                  bodyStyle={{
                    padding: '8px'
                  }}
                  style={{
                    width: '33%',
                    // boxShadow: '0px -1px 1px red',
                    margin: '0 25px',
                    borderRadius: '10px'
                  }}
                >
                  <Form.Item
                    label={
                      <span>
                        With Free Shipping
                      </span>
                    }
                  >
                    {getFieldDecorator('ifAmazon', {
                      rules: [
                        { message: 'Please type!' },
                      ],
                    })(
                    <Switch
                      style={{
                        marginRight: '10px'
                      }}
                      key='11'
                      // onChange={(show) => /*this.setState({ competitorAmazonFlag: show })*/}
                    />
                    )}
                  </Form.Item>
                </Card>                  

              </div>
                
                {/* <Card
                    style={{
                      width: '33%',
                      // boxShadow: '0px -1px 1px red',
                      margin: '5px',
                      borderRadius: '10px'
                    }}
                  >
                    <Switch
                      style={{
                        marginRight: '10px'
                      }}
                      key='11'
                      // onChange={(show) => /*this.setState({ competitorAmazonFlag: show })*/}
                    />
                    <span>
                      Ignore Backordered
                    </span>
                  </Card>                   */}

            </Card>
          
          </Form>
        </div>
      </div>
    );
  }
}

const WrappedForm = Form.create({ name: 'strategy' })(Grid);

export default WrappedForm;
