import React from 'react';
import { Button, Tag, Icon, notification, Row, Col, Statistic, Skeleton } from 'antd';
import moment from 'moment';

class Subscription extends React.Component {
  componentWillMount() {
    const { subscriptionProps } = this.props;
    const { getSubscription } = subscriptionProps;
    getSubscription();
  }

  cancelledTag = () => (
    <Col span={6} offset={9}>
      <div style={{ textAlign: "center" }}>
        <Tag color="red">
          Subscription is Cancelled.
        </Tag>
      </div>
    </Col>
  )

  allStats = (trialStart, trialEnd, nextChargeOn, cancelAt) => {
    return (
      <React.Fragment>
        <Col span={8}>
          <div style={{ textAlign: "center" }}>
            <Statistic
              title="Trial Started At"
              value={moment(trialStart).format("DD MMM, YYYY")}
            />
          </div>
        </Col>
        <Col span={8}>
          <div style={{ textAlign: "center" }}>
            <Statistic
              title="Trial End at"
              value={moment(trialEnd).format("DD MMM, YYYY")}
            />
          </div>
        </Col>
        {
          !cancelAt
            ? (
              <Col span={8}>
                <div style={{ textAlign: "center" }}>
                  <Statistic
                    title="Next Billing Date"
                    value={moment(nextChargeOn).format("DD MMM, YYYY")}
                  />
                </div>
              </Col>
            ) : (
              <Col span={8}>
                <div style={{ textAlign: "center" }}>
                  <Statistic
                    title="Cancellation Date"
                    value={moment(cancelAt).format("DD MMM, YYYY")}
                  />
                </div>
              </Col>
            )
        }
      </React.Fragment>
    )
  }

  nextBillingStat = (nextChargeOn) => (
    <Col span={24}>
      <div style={{ textAlign: "center" }}>
        <Statistic
          title="Next Billing Date"
          value={nextChargeOn === 'N/A' ? ' ' : moment(nextChargeOn).format("DD MMM, YYYY")}
        />
      </div>
    </Col>
  )

  cancelStat = (canceleDate) => (
    <Col span={24}>
      <div style={{ textAlign: "center" }}>
        <Statistic
          title="Cancellation Date"
          value={canceleDate === 'N/A' ? ' ' : moment(canceleDate).format("DD MMM, YYYY")}
        />
      </div>
    </Col>
  )

  // resubscribeButton = (cards) => (
  //   <Button
  //     onClick={() => {
  //       if(!cards || !cards.length) {
  //         return notification.warn({
  //           message: 'CARD',
  //           description: 'Please add a valid card to Re-Subscribe',
  //           top: 65
  //         });
  //       }
  //       const { origin } = window.location;
  //       window.location = `${origin}/stripe/resubscribe`
  //     }}
  //     type="primary">
  //     Re-Subscribe
  //   </Button>
  // )

  retryInvoice = (
    <Button
      type='dashed'
      style={{
        marginLeft: '10px',
        backgroundColor: '#f0750f',
        border: '1px solid #f0750f'
      }}
      onClick={() => {
        const { origin } = window.location;
        window.location = `${origin}/stripe/retry_invoice`
      }}
      type="primary"
    >
      <Icon type='reload' />
      <span> Retry Invoice</span>
    </Button>
  )

  // btnCancelSubscription = (
  //   <Button
  //     style={{
  //       hight: '40px',
  //       marginTop: '20px',
  //       backgroundColor: '#f5222d',
  //       color: '#fff'
  //     }}
  //     type="danger"
  //     icon='close'
  //     onClick={() => {
  //       const { origin } = window.location;
  //       window.location = `${origin}/stripe/cancel_subscription`
  //     }}
  //   >
  //     Cancel Subscription
  //   </Button>
  // )

  render() {
    const { subscriptionProps } = this.props;
    const { payment } = subscriptionProps;
    const { cards, subscription: { loading, payableInvoice, trialStart = 'N/A', trialEnd = "N/A", nextChargeOn = "N/A", cancelled, cancelAt = "N/A", validSubscription, status } } = payment;

    if (loading) {
      return (
        <Skeleton active />
      )
    }

    if (validSubscription === false || status === 401) {
      return (
        <div style={{ textAlign: 'center' }}>
          {/* {this.resubscribeButton(cards)} */}
          {
            payableInvoice
            && (
              <React.Fragment>
                {this.retryInvoice}
                {/* {this.btnCancelSubscription} */}
              </React.Fragment>
            )
          }
        </div>
      )
    }

    return (
      <div>
        <Row type='flex'>
          {
            cancelled
              ? (
                <React.Fragment>
                  {this.cancelledTag()}
                  {/* {this.resubscribeButton(cards)} */}
                </React.Fragment>
              )
              : (
                <React.Fragment>
                  {
                    moment(trialStart).isValid()
                      ? this.allStats(trialStart, trialEnd, nextChargeOn, cancelAt)
                      : (
                        !cancelAt
                          ? this.nextBillingStat(nextChargeOn)
                          : this.cancelStat(cancelAt)
                      )
                  }
                  <Col span={24}>
                    <div style={{ textAlign: "center" }}>
                      {
                        cancelAt
                        // ? this.resubscribeButton(cards)
                        // : this.btnCancelSubscription
                      }
                      {
                        payableInvoice
                        && this.retryInvoice
                      }
                    </div>
                  </Col>
                </React.Fragment>
              )
          }
        </Row>
      </div>
    );
  }
}

export default Subscription;
