import React from 'react';
import { round, isEmpty } from 'lodash';
import { CardElement, injectStripe } from 'react-stripe-elements';
import { Spin, Card, Row, Col, Icon, Button, notification, PageHeader, Statistic, Input } from 'antd';

class PaymentForm extends React.Component {
  state = {
    newAmount: null
  }

  submit = (e) => {
    const { stripe, paymentFormProps } = this.props;
    const { createUserSubscription } = paymentFormProps;
    stripe.createToken()
      .then((response) => {
        if (response && response.token) {
          const token = response.token.id;
          createUserSubscription({ token });
        } else {
          notification.error({
            message: 'Subscription',
            top:65,
            description: 'Invalid Card. Please try different card !',
          });
        }
      })
      .catch((err) => {
        notification.error({
          message: 'Subscription',
          description: err.message,
          top: 65
        });
      })
  }

  render() {
    const { newAmount } = this.state;
    const { paymentFormProps } = this.props;
    const { current_user, payment } = paymentFormProps;
    const { loading } = payment;
    const { email, name } = current_user;
    return (
      <div id='mainDivForPaymentForm' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px'}}
          title='Payment'
        />
        <div style={{ height:'calc(100% - 54px)'}}>
          <Spin tip='Loading...' spinning={loading} style={{height:'100%'}}>
            <Row>
              <Col span={24} offset={6}>
                <Card
                  title='Subscription'
                  description='Enter your credit card details to subscribe.'
                  actions={[
                    <Button type='primary' onClick={this.submit}>Activate</Button>
                  ]}
                  style={{ width: '50%' }}>
                  
                  <Card.Grid style={{ 'width': '100%' }}>
                    <Input  
                      style={{ marginBottom:10}} 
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

                  <Card.Grid style={{ 'width': '100%', textAlign: 'center' }}>
                    {newAmount
                      ? (<div>
                            <strike>
                              <Statistic value={29} prefix={<Icon type='dollar' />} suffix='/ Month' />
                            </strike>
                            <Statistic value={newAmount} prefix={<Icon type='dollar' />} suffix='/ Month' />
                        </div>)
                      : (<Statistic value={29} prefix={<Icon type='dollar' />} suffix='/ Month' />) }
                  </Card.Grid>

                  <Card.Grid style={{ 'width': '100%' }}>
                    <div className='checkout'>
                      <CardElement />
                    </div>
                  </Card.Grid>
                </Card>
              </Col>
            </Row>
          </Spin>
        </div>
      </div>
    );
  }
}

export default injectStripe(PaymentForm);



