import React from 'react';
import { CardElement, injectStripe } from 'react-stripe-elements';
import { Spin, Row, Col, Tag, Card, Button, List, Popconfirm, message, Empty, notification, PageHeader, Input, Modal, Icon } from 'antd';
import SubscriptionInfo from './Subscription';
import InvoiceGrid from './InvoiceGrid';
import PlaidLink from "react-plaid-link";
import Plaid from "plaid";

class PaymentForm extends React.Component {
  componentDidMount() {
    const { paymentFormProps } = this.props;
    const { getCardsForUser, current_user } = paymentFormProps;
    const { id } = current_user;

    getCardsForUser(id);
  }

  state = {
    isCardModalOpen: false
  }

  submit = (e) => {
    const { stripe, paymentFormProps } = this.props;
    const { createUserSubscription, getCardsForUser, current_user, initializeLoading, terminateLoading } = paymentFormProps;
    const { id } = current_user;

    initializeLoading();
    stripe.createToken()
      .then((response) => {
        terminateLoading();
        if (response && response.token) {
          const token = response.token.id;
          createUserSubscription({ token }).then(({ success }) => {
            this.setState({ isCardModalOpen: false });
            if (success) {
              getCardsForUser(id);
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

  markCardAsDefault = (card_id) => {
    if (card_id) {
      const { paymentFormProps } = this.props;
      const { updateCustomersDefaultCard } = paymentFormProps;
      updateCustomersDefaultCard(card_id);
    } else {
      notification.warning({
        message: 'Update Default Card',
        description: 'CardID does not exist !',
        top: 65
      });
    }
  }

  deleteCard = (card_id) => {
    const { paymentFormProps } = this.props;
    const { removeCardFromCustomer, getCardsForUser, current_user } = paymentFormProps;
    removeCardFromCustomer(card_id).then(() => {
      const { id } = current_user;
      getCardsForUser(id);
    });
  }

  handleOnSuccess = (public_token, metadata) => {
    console.log('public_token: ' + public_token);
    console.log('account ID: ' + metadata.account_id);

    const { getAccessToken } = this.props.paymentFormProps;
    getAccessToken(public_token)
      .then((res) => {
        console.log(res);
      });

    // const plaidClient = new Plaid.Client(
    //   '5e4e4bf29baf5d00135f3890',      // '{{PLAID_CLIENT_ID}}',
    //   '4b4d78b0b4516ed9a03e61d3ffe4d2',      // '{{PLAID_SECRET}}',
    //   'f6181d4e23d542c2b186d9858a21c2',      // '{{PLAID_PUBLIC_KEY}}',
    //   Plaid.environments.sandbox
    // );
    // console.log({ plaidClient });
    // console.log('Client Created');
    // plaidClient.exchangePublicToken(public_token, function(err, res) {
    //   const accessToken = res.access_token;
    //   // Generate a bank account token
    //   plaidClient.createStripeToken(accessToken, metadata.account_id, function(err, res) {
    //     const bankAccountToken = res.stripe_bank_account_token;
    //     console.log('bankAccountToken :: ', bankAccountToken);
    //   });
    // });
  }

  handleOnExit = (err, metadata) => {
    if (err) {
      // console.log('With Error Exiting...!');
    }
    // console.log('Without Error Exiting...!');
  }

  saveAndValidateCoupon = _.debounce((event) => {
    const { verifyAndAddCoupon, getCardsForUser, current_user } = this.props.paymentFormProps;
    const coupon = event.target.value;

    verifyAndAddCoupon(coupon).then(() => {
      const { id } = current_user;
      getCardsForUser(id);
    });
  }, 500)

  showCouponTemplate = () => {
    const { paymentFormProps } = this.props;
    const { payment } = paymentFormProps;
    const { subscription, coupon_code, loading } = payment;
    const { validSubscription } = subscription;

    if (validSubscription) {
      return (
        <div style={{ background: 'white'}}>
          <Row gutter={24} style={{ marginBottom: '10px' }}>
            <Col span={6}>
            </Col>
            <Col span={12}>
              {
                coupon_code
                ? (<Input disabled value={coupon_code} addonBefore="Coupon: " />)
                : (<Input onChange={(e) => { e.persist(); this.saveAndValidateCoupon(e); }} addonBefore="Add Coupon: " />)
              }
            </Col>
            <Col span={6}>
            </Col>
          </Row>
        </div>
      );
    }

    return null;
  }

  // getPlaidLink = () => {
  //   return <PlaidLink
  //     key='7'
  //     style={{ width: '100%', background: 'white', border: '1px solid rgb(200, 200, 200)', borderRadius: '4px', padding: '5px 15px' }}
  //     clientName="React Plaid Setup"
  //     env="sandbox"
  //     selectAccount
  //     product={["auth", "transactions"]}
  //     publicKey='f6181d4e23d542c2b186d9858a21c2'
  //     onExit={this.handleOnExit}
  //     onSuccess={this.handleOnSuccess}
  //   >
  //     <Icon type='bank'/>
  //     <span  style={{ paddingLeft: '5px' }}>Add Bank Account</span>
  //   </PlaidLink>;
  // }

  render() {
    const { isCardModalOpen } = this.state;
    const { paymentFormProps } = this.props;
    const { current_user, payment } = paymentFormProps;
    const { loading, cards, default_card } = payment;
    const { email, name } = current_user;

    return (
      <div
      id='mainDivForPaymentForm'
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100% - 80px)',
        marginLeft: '-20px',
        marginRight: '-20px'
      }}>
        <div>
          <PageHeader
            style={{ 
              height: '54px'
            }}
            title='Payment:'
            extra={[
              <Button
                key='1'
                style={{ marginRight: '10px' }}
                icon='credit-card'
                hidden={(cards && cards.length) ? false : true}
                onClick={() => this.setState({ isCardModalOpen: true })}>
                Add Card
              </Button>,
              (cards && cards.length)? <span key='2' style={{ marginRight: '10px' }}>OR</span>: null,
              (cards && cards.length)? //this.getPlaidLink() : null
              <PlaidLink
                key='3'
                style={{ background: 'white', border: '1px solid rgb(200, 200, 200)', borderRadius: '4px', padding: '5px 15px' }}
                clientName="React Plaid Setup"
                env="sandbox"
                selectAccount
                product={["auth", "transactions"]}
                publicKey='10df8d16a198ad29188d6ca695250b'
                onExit={this.handleOnExit}
                onSuccess={this.handleOnSuccess}
              >
                <Icon type='bank'/>
                <span  style={{ paddingLeft: '5px' }}>Add Bank Account</span>
              </PlaidLink>: null
            ]}
          />
        </div>
        {this.showCouponTemplate()}
        <div style={{ padding: '10px'}}>
          <SubscriptionInfo subscriptionProps={paymentFormProps}/>
        </div>
        <div style={{ padding: '10px' }}>
          <Spin tip='Loading...' spinning={loading}>
            <div>
            { cards && cards.length ? 
              <List
                style={{ maxHeight: '100px', overflow: 'auto' }}
                grid={{ column: 1 }}
                dataSource={cards}
                renderItem={({ last4, id, exp_month, exp_year, brand, object }, index) => (
                  <List.Item>
                    <Card
                      title={`${index + 1}) XXXX XXXX XXXX ${last4}`}
                      extra={[
                        id === default_card ?
                          <div key='1'>
                            <Tag style={{ height: '30px', padding: '5px' }} color='teal'>DEFAULT</Tag>
                            <Button type='primary' disabled>
                              {(object === 'card') ? 'Select Card' : 'Select Account' }
                            </Button>
                          </div>
                          :
                          <div key='2'>
                            <Button type='primary' style={{ marginRight: 5 }} onClick={() => this.markCardAsDefault(id)}>
                              Make Default
                            </Button>
                            <Popconfirm
                              title='Are you sure you want to remove this credit card?'
                              onConfirm={() => this.deleteCard(id)}
                              okText='Yes'
                              placement='bottomLeft'
                              cancelText='No'>
                              <Button type='danger' icon='delete'>
                                {(object === 'card') ? 'Remove Card' : 'Remove Account' }
                              </Button>
                            </Popconfirm>
                          </div>
                      ]}>
                      <Row type="flex" justify="start">
                        {(object === 'card')? <Col span={6}><b>{`Expiry date: `}</b>{`${exp_month}/${exp_year}`}</Col>: null }
                        <Col span={6}><b>{(object === 'card') ? `Card Brand: ` : `Bank Name: `}</b>{brand}</Col>
                        <Col span={6}><b>{`Type: `}</b>{object}</Col>
                      </Row>
                    </Card>
                  </List.Item>
                )}
              /> :
              <div>
								<Row>
									<Col span={24}>
										<Empty/>
									</Col>
                  <Col span={6} offset={9}>
										<Button
										  style={{
												width: '100%',
												hight: '40px'
											}}
											icon='credit-card'
											onClick={() => this.setState({ isCardModalOpen: true })}>
											Add Card
										</Button>
                  </Col>
                  <Col style={{ textAlign: 'center' }} span={6} offset={9}>
                    <Tag color="volcano">OR</Tag>
                  </Col>
                  <Col span={6} offset={9}>
                    {!(cards && cards.length)
                    ? <PlaidLink
                      key='7'
                      style={{ width: '100%', background: 'white', border: '1px solid rgb(200, 200, 200)', borderRadius: '4px', padding: '5px 15px' }}
                      clientName="React Plaid Setup"
                      env="sandbox"
                      selectAccount
                      product={["auth", "transactions"]}
                      publicKey='10df8d16a198ad29188d6ca695250b'
                      onExit={this.handleOnExit}
                      onSuccess={this.handleOnSuccess}
                    >
                      <Icon type='bank'/>
                      <span  style={{ paddingLeft: '5px' }}>Add Bank Account</span>
                    </PlaidLink> : null}
                  </Col>
                </Row>
              </div>
            }
            </div>
            <Modal
              width='50%'
              title='Add New Card'
              visible={isCardModalOpen}
              destroyOnClose={true}
              maskClosable={false}
              footer={null}
              onCancel={() => this.setState({ isCardModalOpen: false })}>
              <div>
                <Card
                  actions={[
                    <Button type='primary' loading={loading} onClick={this.submit}>{loading ? 'Adding card' : 'Add Card'}</Button>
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
            </Modal>
          </Spin>
        </div>
        <div style={{ height: '100%' }}>
          <InvoiceGrid/>
        </div>
      </div>
    );
  }
}

export default injectStripe(PaymentForm);



