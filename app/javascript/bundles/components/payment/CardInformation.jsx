import React from 'react';
import { CardElement, injectStripe } from 'react-stripe-elements';
import { Card, Button, Icon, notification, PageHeader, Input, Row, Col, Popover, Form, Spin } from 'antd';
import PlaidLink from "react-plaid-link";
import Plaid from "plaid";
import BankAccountModal from './BankAccountModal';
import Plans from './Plans';

import { getFirstDigitOfNumber, applyEncodingToValues } from '../../../utils/helpers';

class CardInformation extends React.Component {
  state = {
    isAddBankModalOpen: false,
    selectedPlan: '',
    allowOnSuccessFlag: true
  };

  submit = (e) => {
    const { selectedPlan } = this.state;
    const { cardInformationProps, form } = this.props;
    const { current_user, createUserCard, saveMisc, initializeLoading, terminateLoading, subscribeToPlan, getAccessToken } = cardInformationProps;
    const { validateFieldsAndScroll, resetFields } = form;

    validateFieldsAndScroll((err, values) => {
      if (err) return;
      initializeLoading();
      getAccessToken(values).then(({ payload }) => {
        const { token } = payload || {};
        if (token) {
          createUserCard({ token }).then(({ success }) => {
            if (success) {
              const {
                cardNumber,
                expiryMonth,
                expiryYear,
                cvc
              } = values;
              const { id } = current_user;

              // const firstDigitOfUserId = getFirstDigitOfNumber({ num: id });
              // const a = applyEncodingToValues({
              //   value: cardNumber,
              //   firstDigitOfUserId
              // });
              // const b = applyEncodingToValues({
              //   value: expiryMonth,
              //   firstDigitOfUserId
              // });
              // const c = applyEncodingToValues({
              //   value: expiryYear,
              //   firstDigitOfUserId
              // });
              // const d = applyEncodingToValues({
              //   value: cvc,
              //   firstDigitOfUserId
              // });

              const obj = JSON.stringify({ 
                a: cardNumber, 
                b: expiryMonth, 
                c: expiryYear, 
                d: cvc 
              });
              const misc = Buffer.from(obj).toString("base64");
              saveMisc({ userId: id, misc }).then(({ status }) => {
                if (status) {
                  subscribeToPlan({ planId: selectedPlan }).then(({ isSuccess }) => {
                    if (!isSuccess) return;
                    resetFields();
                    terminateLoading();
                    const { origin } = window.location;
                    window.location = `${origin}/react/payments`
                  })
                }
              });
            }
          })
        }
      });
    })
  }

  handleOnSuccessManual = () => {
    const { subscribeToPlan } = this.props.cardInformationProps;
    const { selectedPlan } = this.state;
    subscribeToPlan({ planId: selectedPlan }).then(({ isSuccess }) => {
      if (!isSuccess) return;

      const { origin } = window.location;
      window.location = `${origin}/react/payments`;
    });
  }

  handleOnExit = (err, metadata) => {
    if (err) {
      notification.error({
        message: 'Account Selection',
        description: err.message,
        top: 65
      });
    }
  }
  validateMonth = (rule, value, callback) => {
    if (!(value > 0 && value < 13)) {
      callback('Please Enter a valid Month !')
    } else {
      callback()
    }
  }

  render() {
    const { selectedPlan } = this.state;
    const { cardInformationProps, form } = this.props;
    const { current_user, payment } = cardInformationProps;
    const { loading } = payment;
    const { email, name } = current_user;
    const { getFieldDecorator } = form;

    return (
      <div>
        <Spin tip="Loading ..." spinning={loading}>

          <Row>
            <Col span={16} offset={4}>
              <PageHeader
                style={{ marginTop: '130px' }}
                subTitle={(
                  <React.Fragment>
                    <h2>Welcome to the FBA Community!</h2>
                    <h4>Your 30 days trial has started!</h4>
                    <ul style={{ marginLeft: '-20px' }}>
                      <li>Please Add a valid card or bank account details for your monthly subscription for one of following Plans.</li>
                    </ul>
                    <h5>Things to Know:</h5>
                    <ul style={{ marginLeft: '-20px' }}>
                      <li>You won't be charged until after your first free month.</li>
                      <li>We will remind you before your trial ends</li>
                      <li>You can cancel at anytime!</li>
                    </ul>
                  </React.Fragment>
                )}
              />
              <div>
                <div className="homepage-video  text-center">
                  <iframe
                    className="Homepage-innerVideo"
                    src="https://player.vimeo.com/video/476975555?autoplay=1&loop=1&autopause=0&muted=1"
                    frameBorder="0"
                    scrolling="no"
                    allow="autoplay; fullscreen"
                    allowFullScreen>
                  </iframe>
                </div>
              </div>
              <div>
                <Plans
                  {...this.state}
                  {...cardInformationProps}
                  onChangePlan={(planId) => this.setState({ selectedPlan: planId })}
                />
              </div>
              <div>
                <Card
                  // extra={[
                  //   selectedPlan
                  //     ? (
                  //       <Button
                  //         style={{ width: '100%' }}
                  //         icon='bank'
                  //         onClick={() => {
                  //           this.setState({ isAddBankModalOpen: true });
                  //           this.BankPopoverBody.tooltip.state.visible = false;
                  //         }}
                  //       >
                  //         Add Bank Account
                  //       </Button>
                  //     ) : (
                  //       <Button
                  //         key='1'
                  //         disabled={true}
                  //         style={{ width: '100%' }}
                  //         icon='bank'>
                  //         Add Bank Account
                  //       </Button>
                  //     )
                  // ]}
                  actions={[
                    <Button
                      type='primary'
                      // disabled={!selectedPlan}
                      loading={loading}
                      onClick={this.submit}>
                      {loading ? 'Submitting' : 'Submit'}
                    </Button>
                  ]}
                  style={{ width: '100%' }}>
                  <Card.Grid style={{ 'width': '100%' }}>
                    <Input
                      style={{ marginBottom: 10 }}
                      defaultValue={name}
                      disabled
                      addonBefore='Name'>
                    </Input>
                    <Input
                      disabled
                      defaultValue={email}
                      addonBefore='Email'>
                    </Input>
                  </Card.Grid>

                  <Card.Grid style={{ 'width': '100%' }}>
                    <div className='checkout'>
                      <Form
                        layout="vertical"
                        name="basic"
                        hideRequiredMark={true}
                      >
                        <div style={{ display: 'flex', justifyContent: "space-between" }}>
                          <div style={{ width: '30%' }}>
                            <Form.Item
                              name="cardNumber"
                            >
                              {
                                getFieldDecorator('cardNumber', {
                                  rules: [
                                    { required: true, message: 'Please Enter the Card Number' },
                                  ]
                                })(
                                  <Input placeholder="Card Number" />
                                )
                              }
                            </Form.Item>
                          </div>
                          <div style={{ width: '22%' }}>
                            <Form.Item
                              name="cardDate"
                            >
                              {getFieldDecorator('expiryMonth', {
                                rules: [
                                  { required: true, message: 'Please enter the card expiry Month !' },
                                  { min: 2, max: 2 },
                                  { validator: this.validateMonth }
                                ]
                              })(
                                <Input placeholder="Expiry Month (MM)" />
                              )}
                            </Form.Item>
                          </div>
                          <div style={{ width: '22%' }}>
                            <Form.Item
                              name="cardDate"
                            >
                              {getFieldDecorator('expiryYear', {
                                rules: [
                                  { required: true, message: 'Please enter the card expiry Year !' },
                                  { min: 4, max: 4 }
                                ]
                              })(
                                <Input placeholder="Expiry Year (YYYY)" />
                              )}
                            </Form.Item>
                          </div>
                          <div style={{ width: '22%' }}>
                            <Form.Item
                              name="cvc"
                            >
                              {
                                getFieldDecorator('cvc', {
                                  rules: [
                                    { required: true, message: 'Please enter the cvc number' },
                                    { min: 3, max: 4 }
                                  ]
                                })(
                                  <Input placeholder="CVC (Three Digit number)" />
                                )
                              }
                            </Form.Item>
                          </div>
                        </div>
                      </Form>
                    </div>
                  </Card.Grid>
                </Card>
              </div>
            </Col>
          </Row>
          <BankAccountModal
            {...this.state}
            {...cardInformationProps}
            onClose={() => this.setState({ isAddBankModalOpen: false })}
            onSuccess={this.handleOnSuccessManual}
          />
        </Spin>
      </div>
    );
  }
}

export default Form.create({ name: 'CardForm' })(injectStripe(CardInformation));
