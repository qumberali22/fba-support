import React from 'react';
import { round, isEmpty } from 'lodash';
import { CardElement, injectStripe } from 'react-stripe-elements';
import { Spin, Row, Col, Tag, Card, Button, List, Avatar, Icon, notification, PageHeader, Statistic, Input } from 'antd';

const data = [
  {
    card_number: 'xxxx xxxx xxxx 4356',
    exp_month: 5,
    exp_year: '2030',
    type: 'VISA'
  },
  {
    card_number: 'xxxx xxxx xxxx 9573',
    exp_month: 1,
    exp_year: '2021',
    type: 'MASTER'
  }
];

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
            <div style={{height:'40%', padding: '30px', marginBottom:10}}>
              <List
                grid={{ column: 1 }}
                dataSource={data}
                renderItem={item => (
                  <List.Item>
                    <Card
                      title={item.card_number} 
                      extra={[
                        item.exp_year === '2021' && <Tag key='1' style={{height:'30px', padding: '5px'}} color="#FF4C41">CURRENTLY ENABLED</Tag>,
                        <Button key='2'>
                          Select Card
                        </Button>
                      ]}>
                        <Row type="flex" justify="start">
                          <Col span={8}><b>{`Expiry month: `}</b>{item.exp_month}</Col>
                          <Col span={8}><b>{`Expiry year: `}</b>{item.exp_year}</Col>
                          <Col span={8}><b>{`Card type: `}</b>{item.type}</Col>
                        </Row>
                    </Card>
                  </List.Item>
                )}
              />
            </div>
            <div style={{height:'60%'}}>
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

                    <Card.Grid style={{ 'width': '100%' }}>
                      <div className='checkout'>
                        <CardElement />
                      </div>
                    </Card.Grid>
                  </Card>
                </Col>
              </Row>
            </div>
          </Spin>
        </div>
      </div>
    );
  }
}

export default injectStripe(PaymentForm);



