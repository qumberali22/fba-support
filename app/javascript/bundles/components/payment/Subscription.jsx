import React from 'react';
import { Card, Button, message, Tag, notification, PageHeader, Input, Row, Col, Statistic, Skeleton } from 'antd';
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
        <Col span={6} offset={5}>
          <Statistic
            title="Trial Started At"
            value={moment(trialStart).format("DD MMM, YYYY")}
          />
        </Col>
        <Col span={6}>
          <Statistic
            title="Trial End at"
            value={moment(trialEnd).format("DD MMM, YYYY")}
          />
        </Col>
        {
          !cancelAt
          ? (
              <Col span={6}>
                <Statistic
                  title="Next Billing Date"
                  value={moment(nextChargeOn).format("DD MMM, YYYY")}
                />
              </Col>
            ) : (
              <Col span={6}>
                <Statistic
                  title="Cancellation Date"
                  value={moment(cancelAt).format("DD MMM, YYYY")}
                />
              </Col>
            )
        }
      </React.Fragment>
    )
  }

  nextBillingStat = (nextChargeOn) => (
    <Col span={6} offset={11}>
      <Statistic
        title="Next Billing Date"
        value={moment(!nextChargeOn).isValid ? ' ' : moment(nextChargeOn).format("DD MMM, YYYY")}
      />
    </Col>
  )

  cancelStat = (canceleDate) => (
    <Col span={6} offset={11}>
      <Statistic
        title="Cancellation Date"
        value={moment(canceleDate).isValid ? ' ' : moment(canceleDate).format("DD MMM, YYYY")}
      />
    </Col>
  )

  resubscribeButton = () => (
    <Row>
      <Col span={24}>
        <div style={{ textAlign: "center", marginTop: '30px' }}>
          <Button
            onClick={() => {
              const { origin } = window.location;
              window.location = `${origin}/stripe/resubscribe`
            }}
            type="primary">
            Re-Subscribe
              </Button>
        </div>
      </Col>
    </Row>
  )

  render() {
    const { subscriptionProps } = this.props;
    const { payment } = subscriptionProps;
    const { loading, subscription: { trialStart = 'N/A', trialEnd = "N/A", nextChargeOn = "N/A", cancelled, cancelAt, validSubscription } } = payment;

    if (loading) {
      return (
        <Skeleton active />
      )
    }

    if (!validSubscription) {
      this.resubscribeButton()
    }

    return (
      <div>
        <Row style={{ marginTop: '20px' }}>
          {cancelled ?
            <React.Fragment>
              {this.cancelledTag()}
              {this.resubscribeButton()}
            </React.Fragment>
            :
            <React.Fragment>
              {moment(trialStart).isValid() ?
                this.allStats(trialStart, trialEnd, nextChargeOn, cancelAt)
                : (
                    !cancelAt
                    ? this.nextBillingStat(nextChargeOn)
                    : this.cancelStat(cancelAt)
                  )
              }
              <Col span={24}>
                <div style={{ textAlign: "center" }}>
                { !cancelAt ? 
                  <Button
                    style={{
                      hight: '40px',
                      marginTop: '20px',
                      backgroundColor: '#f5222d',
                      color: '#fff'
                    }}
                    type="danger"
                    icon='close'
                    onClick={() => {
                      const { origin } = window.location;
                      window.location = `${origin}/stripe/cancel_subscription`
                    }}
                  >
                    Cancel Subscription
                  </Button>
                  : this.resubscribeButton()
                }
                </div>
              </Col>
            </React.Fragment>
          }
        </Row>
      </div>
    );
  }
}

export default Subscription;
