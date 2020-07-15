import React from 'react';
import { CardElement, injectStripe } from 'react-stripe-elements';
import { Card, Button, Icon, notification, PageHeader, Input, Row, Col } from 'antd';
import PlaidLink from "react-plaid-link";
import Plaid from "plaid";
import Plans from './Plans';


class CardInformation extends React.Component {
  state = {
    isAddBankModalOpen: false,
    selectedPlan: ''
  };

  submit = (e) => {
    const { stripe, cardInformationProps } = this.props;
    const { createUserSubscription, initializeLoading, terminateLoading } = cardInformationProps;

    initializeLoading();
    stripe.createToken()
      .then((response) => {
        terminateLoading();
        if (response && response.token) {
          const token = response.token.id;
          createUserSubscription({ token }).then(({ success }) => {
            if (success) {
              const { origin } = window.location;
              window.location = `${origin}/stripe/manage_subscription`;
            }
          });
        } else {
          notification.error({
            message: 'Subscription',
            top: 65,
            description: 'Invalid Card. Please try different card !',
          });
        }
      })
      .catch((err) => {
        terminateLoading();
        notification.error({
          message: 'Subscription',
          description: err.message,
          top: 65
        });
      })
  }

  handleOnSuccess = (public_token, metadata) => {
    const { addBankAccount } = this.props.cardInformationProps;
    addBankAccount(public_token, metadata.account_id)
      .then(() => {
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
    const { cardInformationProps } = this.props;
    const { current_user, payment } = cardInformationProps;
    const { loading } = payment;
    const { email, name } = current_user;

    return (
      <div>
        <Row>
          <Col span={16} offset={4}>
            <PageHeader
              style={{ height: '275px', marginTop: '130px' }}
              subTitle={(
                <React.Fragment>
                  <h2>Welcome to the FBA Community!</h2>
                  <h4>Your 30 days trial has started!</h4>
                  <ul style={{ marginLeft: '-20px' }}>
                    <li>Please Add a valid card for your monthly subscription for <strong>$99.99</strong>. Or Skip to add payment information later.</li>
                  </ul>
                  <h5>Things to Know:</h5>
                  <ul style={{ marginLeft: '-20px' }}>
                    <li>You won't be charged until after your first free month.</li>
                    <li>We will remind you before your trial ends</li>
                    <li>You can cancel at anytime!</li>
                    <li>If you prefer to avoid a CC fee, please feel free to initiate your ACH details within the settings page.</li>
                  </ul>
                </React.Fragment>
              )}
            />
            <div>
              <Plans
                {...this.state}
                onChangePlan={(planId) => this.setState({ selectedPlan: planId })}
              />
            </div>
            <div>
              <Card
                extra={[
                  <Button
                    key='1'
                    type='link'
                    onClick={() => {
                      const { origin } = window.location;
                      window.location = `${origin}/stripe/manage_subscription`;
                    }}
                  >
                    Skip for now
                  </Button>,
                  <PlaidLink
                    key='3'
                    style={{ background: 'white', border: '1px solid rgb(200, 200, 200)', borderRadius: '4px', padding: '5px 15px' }}
                    clientName="React Plaid Setup"
                    env={process.env.PLAID_ENV}
                    selectAccount
                    product={[process.env.PLAID_PRODUCTS]}
                    publicKey={process.env.PLAID_PUBLIC_KEY}
                    onExit={this.handleOnExit}
                    onSuccess={this.handleOnSuccess}>
                    <Icon type='bank'/>
                    <span  style={{ paddingLeft: '5px' }}>Add Bank Account For Payment</span>
                  </PlaidLink>
                ]}
                actions={[
                  <Button
                    type='primary'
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
                    <CardElement />
                  </div>
                </Card.Grid>
              </Card>
            </div>
          </Col>
        </Row>
      </div>
    );
  }
}

export default injectStripe(CardInformation);
