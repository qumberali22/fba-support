import React from 'react';
import { Modal, List, Row, Col, Card, Icon, Spin, Button, Tooltip } from 'antd';
import { Elements, StripeProvider } from 'react-stripe-elements';

import CardPayment from './CardPayment.jsx';

const NewCardModal = (props) => {
  const { 
    drawerExtras,
    isAddNewCard,
    cards,
    closeModal,
    confirmPaymentForSalesConfirmationInvoice,
    addNewCard,
    getUserCards,
    fetchingForNewCard,
    fetchingForCharging,
    fetchingForCards
  } = props;
  return (
    <div>
      <Modal
        width='50%'
        destroyOnClose
        footer={[]}
        visible={isAddNewCard}
        onCancel={() => closeModal(false)}
      >
        <div>
          {/* <div> */}
            <StripeProvider apiKey={process.env.DISTRO_STRIPE_PUBLISHABLE_KEY}>
              <div className="example" style={{ height:'100%' }}>
                <Elements>
                  <CardPayment
                    closeModal={closeModal}
                    drawerExtras={drawerExtras}
                    fetchingForCharging={fetchingForCharging}
                    fetchingForNewCard={fetchingForNewCard}
                    addNewCard={addNewCard}
                    getUserCards={getUserCards}
                    confirmPaymentForSalesConfirmationInvoice={confirmPaymentForSalesConfirmationInvoice}
                  />
                </Elements>
              </div>
            </StripeProvider>
          {/* </div> */}
          <div style={{ marginTop: '20px' }}>
            <Spin tip='Loading...' spinning={fetchingForCards}>
              <List
                style={{ maxHeight: '200px', overflow: 'auto' }}
                grid={{ column: 1 }}
                dataSource={cards}
                renderItem={({ last4, id, exp_month, exp_year, brand, object, bank_name, status }, index) => (
                  <List.Item>
                    <Card
                      headStyle={{ height: 0 }}
                      bodyStyle={{ padding: 10 }}
                      title={<div>{index + 1}: <Icon style={{ fontSize: '20px', padding: '0 10px', color: 'black' }} type={object === 'card' ? 'credit-card' : 'bank'} /> XXXX XXXX XXXX {last4}</div>}
                      extra={[
                        <div key='1' style={{ marginTop: '-7px' }}>
                          <Tooltip title='Select Card'>
                            <Button size='small' type='primary'>
                              <Icon type="check-circle" theme="filled" />
                            </Button>
                          </Tooltip>
                        </div>
                      ]}
                      >
                      <Row type="flex" justify="start">
                        <Col span={6}><b>{`Type: `}</b>{(object === 'card') ? 'Credit Card' : 'Bank Account'}</Col>
                        {bank_name ? <Col span={6}><b>Bank Name: </b>{bank_name}</Col> : null}
                        {brand ? <Col span={6}><b>Card Brand: </b>{brand}</Col> : null}
                        {(object === 'card') ? <Col span={6}><b>{`Expiry date: `}</b>{`${exp_month}/${exp_year}`}</Col> : null}
                        {/* {(object === 'bank_account' && status) ? <Col span={6}><b>{`Status: `}</b>{this.getStatus(status)}</Col> : null} */}
                      </Row>
                    </Card>
                  </List.Item>
                )}
              />
            </Spin>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default NewCardModal;