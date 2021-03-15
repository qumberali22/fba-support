import React from 'react';
import { CardElement, injectStripe } from 'react-stripe-elements';
import { Spin, Row, Col, Tag, Card, Button, List, Popconfirm, message, Empty, notification, PageHeader, Input, Modal, Icon, Popover, Form, Tooltip } from 'antd';
import SubscriptionInfo from './Subscription';
import InvoiceGrid from './InvoiceGrid';
import PlaidLink from "react-plaid-link";
import Plaid from "plaid";

import BankAccountModal from './BankAccountModal';
import ChangePlanModal from './ChangePlanModal';

import { getFirstDigitOfNumber, applyEncodingToValues } from '../../../utils/helpers';


const layout = {
  labelCol: {
    span: 4,
  },
  wrapperCol: {
    span: 16,
  },
};

const tailLayout = {
  wrapperCol: {
    offset: 8,
    span: 16,
  },
}


class PaymentForm extends React.Component {
  componentDidMount() {
    const { paymentFormProps } = this.props;
    const { getCardsForUser, current_user, getPlans, gettingChargesList } = paymentFormProps;
    const { id } = current_user;

    getCardsForUser(id);
    getPlans();
  }

  state = {
    isCardModalOpen: false,
    isAddBankModalOpen: false,
    isChangePlanOpen: false,
    cardNumber: '',
    cardDate: '',
    cvc: '',
    allowOnSuccessFlag: false
  }

  submit = (e) => {
    const { paymentFormProps, form } = this.props;
    const { createUserCard, getCardsForUser, current_user, initializeLoading, terminateLoading, getAccessToken, saveMisc } = paymentFormProps;
    const { id } = current_user;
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
                  terminateLoading();
                  resetFields();
                  this.setState({ isCardModalOpen: false });
                  getCardsForUser(id);
                } else {
                  terminateLoading();
                  resetFields();
                }
              });
            } else {
              terminateLoading();
              resetFields();
            }
          })
        }
      })
    })
  }

  markCardAsDefault = (card_id, item) => {
    if (card_id) {
      const { paymentFormProps } = this.props;
      const { updateCustomersDefaultCard } = paymentFormProps;
      updateCustomersDefaultCard(card_id, item);
    } else {
      notification.warning({
        message: 'Update Default Card',
        description: 'CardID does not exist !',
        top: 65
      });
    }
  }

  deleteCard = (card_id, object) => {
    const { paymentFormProps } = this.props;
    const { removeCardFromCustomer, getCardsForUser, current_user } = paymentFormProps;
    removeCardFromCustomer(card_id, object).then(() => {
      const { id } = current_user;
      getCardsForUser(id);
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

    // if (validSubscription) {
    //   return (
    //     <div style={{ background: 'white' }}>
    //       <Row gutter={24} style={{ marginBottom: '10px' }}>
    //         <Col span={6}>
    //         </Col>
    //         {/* <Col span={12}>
    //           {
    //             coupon_code ? (<Input disabled value={coupon_code} addonBefore="Coupon: " />)
    //               : (<Input onChange={(e) => { e.persist(); this.saveAndValidateCoupon(e); }} addonBefore="Add Coupon: " />)
    //           }
    //         </Col> */}
    //         <Col span={6}>
    //         </Col>
    //       </Row>
    //     </div>
    //   );
    // }

    return null;
  }

  getStatus = (status) => {
    if (status === 'verified') return <Tag color="green">Verified</Tag>;
    else if (status === 'validated') return <Tag color="green">Validated</Tag>;
    else if (status === 'new') return <Tag color="cyan">Need to be Verified</Tag>;
    else if (status === 'verification_failed') return <Tag color="red">Verification Failed</Tag>;
    else if (status === 'errored') return <Tag color="red">Errored:Something Went Wrong</Tag>;
  }

  onChange = (e, value) => {
    if (value === 'cardDate') {
      this.setState({ cardDate: e.target.value });
    } else if (value === 'cardNumber') {
      this.setState({ cardNumber: e.target.value })
    } else if (value === 'cvc') {
      this.setState({ cvc: e.target.value })
    }
  }

  validateMonth = (rule, value, callback) => {
    if (!(value > 0 && value < 13)) {
      callback('Please Enter a valid Month !')
    } else {
      callback()
    }
  }

  subscriptionStat = ({ active_subscription, cancelled_subscription, planId, planName }) => {
    if (active_subscription == null && cancelled_subscription !== null) {
      return <div>You have currently subscribed <strong>{planName}</strong> and will be cancelled after current billing cycle.</div>
    } else if (planId) {
      return <div>You have currently subscribed <strong>{planName}</strong></div>
    } else {
      return <div>
        You are not subscribed to any plan!
    </div>
    }
  }

  render() {
    const { isCardModalOpen } = this.state;
    const { paymentFormProps, form } = this.props;
    const { current_user, payment, deleteAcount } = paymentFormProps;
    const { cardsLoading, loading, cards, default_card, plans = [], subscription } = payment;
    const { active_subscription, cancelled_subscription } = subscription || {};
    const { email, name } = current_user;

    const { qb_plan_id: planId } = active_subscription ? active_subscription || {} : cancelled_subscription || {};
    const { getFieldDecorator } = form;
    const { name: planName } = plans.find(({ id }) => id == planId) || {};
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
            extra={
              (cards && cards.length > 0)
              &&
              (
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Button
                    key='1'
                    style={{ marginRight: '10px' }}
                    icon='credit-card'
                    hidden={(cards && cards.length) ? false : true}
                    onClick={() => this.setState({ isCardModalOpen: true })}>
                    Add Card
                  </Button>
                  {/* <div style={{ marginRight: '10px' }}>OR</div>
                  <Button
                    key='4'
                    icon='bank'
                    onClick={() => this.setState({ isAddBankModalOpen: true })}
                  >
                    Add Bank Account
                    </Button> */}
                </div>
              )
            }
          />
        </div>
        {this.showCouponTemplate()}
        <div style={{ backgroundColor: '#fff', textAlign: 'center' }}>
          {
            this.subscriptionStat({ active_subscription, cancelled_subscription, planId, planName })
          }
          <Tooltip title={!cards.length ? "Add Payment Details First" : ''}>
            <Button
              type='link'
              disabled={cards && !cards.length}
              onClick={() => this.setState({ isChangePlanOpen: true })}>
              {planId ? 'Change Plan' : 'Subscribe to Plan'}
            </Button>
          </Tooltip>
        </div>
        <div style={{ padding: '10px' }}>
          <SubscriptionInfo subscriptionProps={paymentFormProps} />
        </div>
        <div className="cards-box" style={{ height: '45%', padding: '10px' }}>
          <Spin tip='Loading...' spinning={cardsLoading}>
            <div>
              {cards && cards.length ?
                <List
                  style={{ maxHeight: '160px', overflow: 'auto' }}
                  grid={{ column: 1 }}
                  dataSource={cards}
                  renderItem={(item, index) => {
                    const { id, object, bank_name, status, cardType, expYear, expMonth, accountNumber, number } = item || {};
                    let last4 = accountNumber ? accountNumber.substr(-4) : number.substr(-4);
                    return (<List.Item>
                      <Card
                        title={<div>{index + 1}: <Icon style={{ fontSize: '20px', padding: '0 10px', color: 'black' }} type={object === 'card' ? 'credit-card' : 'bank'} /> XXXX XXXX XXXX {last4}</div>}
                        extra={[
                          id === default_card ?
                            <div key='1'>
                              <Tag style={{ height: '30px', padding: '5px' }} color='teal'>DEFAULT</Tag>
                            </div>
                            :
                            <div key='2'>
                              <Button type='primary' style={{ marginRight: 5 }} onClick={() => this.markCardAsDefault(id, item)}>
                                Make Default
                            </Button>
                              <Popconfirm
                                title={`Are you sure you want to remove this ${cardType ? 'Credit Card' : 'Bank Account'}?`}
                                onConfirm={() => this.deleteCard(id, item)}
                                okText='Yes'
                                placement='bottomLeft'
                                cancelText='No'>
                                <Button type='danger' icon='delete'>
                                  {cardType ? 'Remove Card' : 'Remove Account'}
                                </Button>
                              </Popconfirm>
                            </div>
                        ]}>
                        <Row type="flex" justify="start">
                          <Col span={6}><b>{`Type: `}</b>{cardType ? 'Credit Card' : 'Bank Account'}</Col>
                          {bank_name ? <Col span={6}><b>Bank Name: </b>{bank_name}</Col> : null}
                          {cardType ? <Col span={6}><b>Card Brand: </b>{cardType}</Col> : null}
                          {cardType ? <Col span={6}><b>{`Expiry date: `}</b>{`${expMonth}/${expYear}`}</Col> : null}

                          {(object === 'bank_account' && status) ? <Col span={6}><b>{`Status: `}</b>{this.getStatus(status)}</Col> : null}
                        </Row>
                      </Card>
                    </List.Item>
                    )
                  }}
                /> :
                <div>
                  <Row>
                    <Col span={24}>
                      <Empty />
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
                    {/* <Col style={{ textAlign: 'center' }} span={6} offset={9}>
                      <Tag color="volcano">OR</Tag>
                    </Col>
                    <Col span={6} offset={9}>
                      {!(cards && cards.length)
                        ?
                        <Button
                          style={{ width: '100%' }}
                          icon='bank'
                          onClick={() => this.setState({ isAddBankModalOpen: true })}
                        >
                          Add Bank Account
                          </Button>
                        : null}
                    </Col> */}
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
                    <Button type='primary' loading={loading} onClick={() => this.submit()}>{loading ? 'Adding card' : 'Add Card'}</Button>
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
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <div style={{ width: '30%' }}>
                            <Form.Item
                              name="cardNumber"
                            >
                              {getFieldDecorator('cardNumber', {
                                rules: [
                                  { required: true, message: 'Please Enter the Card Number' }
                                ]
                              })(
                                <Input placeholder="Card Number" />
                              )}
                            </Form.Item>
                          </div>
                          <div style={{ width: "22%" }}>
                            <Form.Item
                              name="cardDate"
                            >
                              {getFieldDecorator('expiryMonth', {
                                rules: [
                                  { required: true, message: 'Please enter the correct card expiry Month !' },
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
            </Modal>
          </Spin>
        </div>
        <div style={{ height: '70%' }}>
          <InvoiceGrid />
        </div>

        <BankAccountModal
          {...this.state}
          {...paymentFormProps}
          onClose={() => this.setState({ isAddBankModalOpen: false })}
        />

        <ChangePlanModal
          {...this.state}
          {...paymentFormProps}
          onClose={() => this.setState({ isChangePlanOpen: false })}
        />
      </div >
    );
  }
}

export default Form.create({ name: 'CardForm' })(injectStripe(PaymentForm));
