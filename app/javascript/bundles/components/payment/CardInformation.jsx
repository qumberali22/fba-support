import React from 'react';
import { CardElement, injectStripe } from 'react-stripe-elements';
import { Card, Button, Icon, notification, PageHeader, Input, Row, Col, Popover, Form } from 'antd';
import PlaidLink from "react-plaid-link";
import Plaid from "plaid";
import BankAccountModal from './BankAccountModal';
import Plans from './Plans';


class CardInformation extends React.Component {
  state = {
    isAddBankModalOpen: false,
    selectedPlan: ''
  };

  submit = (e) => {
    const { selectedPlan } = this.state;
    const { stripe, cardInformationProps, form } = this.props;
    const { createUserSubscription, initializeLoading, terminateLoading, subscribeToPlan, getAccessToken } = cardInformationProps;
    const { validateFieldsAndScroll, resetFields } = form;

    validateFieldsAndScroll((err, values) => {
      if (err) return;
      initializeLoading();
      getAccessToken(values);
      terminateLoading();
    })

    // // VALIDATING CARD WITH STRIPE
    // stripe.createToken()
    //   .then((response) => {
    //     terminateLoading();

    //     // NOTIFY... IF CARD IS INVALID
    //     if (!response || !response.token) {
    //       return notification.error({
    //         message: 'Subscription',
    //         top: 65,
    //         description: 'Invalid Card. Please try different card !',
    //       });
    //     }

    //     const token = response.token.id;
    //     // SAVING USER CARD INFORMATION
    //     createUserSubscription({ token }).then(({ success }) => {
    //       if (!success) return

    //       // CREATING SUBSCRIPTION OF SELECTED PLAN
    //       subscribeToPlan({ planId: selectedPlan }).then(({ isSuccess }) => {
    //         if (!isSuccess) return;

    //         const { origin } = window.location;
    //         window.location = `${origin}/stripe/manage_subscription`;
    //       });
    //     });
    //   })
    //   .catch((err) => {
    //     terminateLoading();
    //     notification.error({
    //       message: 'Subscription',
    //       description: err.message,
    //       top: 65
    //     });
    //   })
  }

  handleOnSuccess = (public_token, metadata) => {
    const { addBankAccount, subscribeToPlan } = this.props.cardInformationProps;
    const { selectedPlan } = this.state;

    addBankAccount(public_token, metadata.account_id).then(({ isSuccess }) => {
      if (!isSuccess) return;

      // CREATING SUBSCRIPTION OF SELECTED PLAN
      subscribeToPlan({ planId: selectedPlan }).then(({ isSuccess }) => {
        if (!isSuccess) return;

        const { origin } = window.location;
        window.location = `${origin}/stripe/manage_subscription`;
      });
    });
  }

  handleOnSuccessManual = () => {
    const { subscribeToPlan } = this.props.cardInformationProps;
    const { selectedPlan } = this.state;
    subscribeToPlan({ planId: selectedPlan }).then(({ isSuccess }) => {
      if (!isSuccess) return;

      const { origin } = window.location;
      window.location = `${origin}/stripe/manage_subscription`;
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

  render() {
    const { selectedPlan } = this.state;
    const { cardInformationProps, form } = this.props;
    const { current_user, payment } = cardInformationProps;
    const { loading } = payment;
    const { email, name } = current_user;
    const { getFieldDecorator } = form;

    return (
      <div>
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
                extra={[
                  selectedPlan
                    ? (
                      // <Popover
                      //   key='2'
                      //   title='How would you like to add your Bank Account using with...?'
                      //   trigger='click'
                      //   placement='bottomLeft'
                      //   ref={(ref) => this.BankPopoverBody = ref}
                      //   content={
                      //     <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      //       <PlaidLink
                      //         key='1'
                      //         style={{ background: 'white', border: '1px solid rgb(200, 200, 200)', borderRadius: '4px', padding: '5px 15px' }}
                      //         clientName="Sales.Support"
                      //         env={process.env.PLAID_ENV}
                      //         selectAccount
                      //         product={[process.env.PLAID_PRODUCTS]}
                      //         publicKey={process.env.PLAID_PUBLIC_KEY}
                      //         onExit={this.handleOnExit}
                      //         onSuccess={this.handleOnSuccess}>
                      //         Plaid
                      //       </PlaidLink>
                      //       <Button
                      //         key='4'
                      //         onClick={() => {
                      //           this.setState({ isAddBankModalOpen: true });
                      //           this.BankPopoverBody.tooltip.state.visible = false;
                      //         }}
                      //         style={{ marginLeft: '10px' }}>
                      //         Manual
                      //       </Button>
                      //     </div>
                      //   }>
                      <Button
                        style={{ width: '100%' }}
                        icon='bank'
                        onClick={() => {
                          this.setState({ isAddBankModalOpen: true });
                          this.BankPopoverBody.tooltip.state.visible = false;
                        }}
                      >
                        Add Bank Account
                      </Button>
                      // </Popover>
                    ) : (
                      <Button
                        key='1'
                        disabled={true}
                        style={{ width: '100%' }}
                        icon='bank'>
                        Add Bank Account
                      </Button>
                    )
                ]}
                actions={[
                  <Button
                    type='primary'
                    disabled={!selectedPlan}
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
                        <div style={{ width: '24%' }}>
                          <Form.Item
                            name="cardNumber"
                          >
                            {
                              getFieldDecorator('cardNumber', {
                                rules: [
                                  { required: true, message: 'Please Enter the Card Number' }
                                ]
                              })(
                                <Input addonBefore="Card Number" placeholder="Card Number" />
                              )
                            }
                          </Form.Item>
                        </div>
                        <div style={{ width: '24%' }}>
                          <Form.Item
                            name="cardDate"
                          >
                            {getFieldDecorator('expiryMonth', {
                              rules: [
                                { required: true, message: 'Please enter the card expiry Month !' }
                              ]
                            })(
                              <Input addonBefore="Card Expiry Month" placeholder="MM" />
                            )}
                          </Form.Item>
                        </div>
                        <div style={{ width: '24%' }}>
                          <Form.Item
                            name="cardDate"
                          >
                            {getFieldDecorator('expiryYear', {
                              rules: [
                                { required: true, message: 'Please enter the card expiry Year !' }
                              ]
                            })(
                              <Input addonBefore="Card Expiry Year" placeholder="YYYY" />
                            )}
                          </Form.Item>
                        </div>
                        <div style={{ width: '24%' }}>
                          <Form.Item
                            name="cvc"
                          >
                            {
                              getFieldDecorator('cvc', {
                                rules: [
                                  { required: true, message: 'Please enter the cvc number' }
                                ]
                              })(
                                <Input addonBefore="CVC" placeholder="Three Digit number" />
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
      </div>
    );
  }
}

export default Form.create({ name: 'CardForm' })(injectStripe(CardInformation));
