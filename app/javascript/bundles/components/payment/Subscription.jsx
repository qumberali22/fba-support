import React from 'react';
import { Button, Tag, Icon, notification, Row, Col, Statistic, Skeleton } from 'antd';
import moment from 'moment';

class Subscription extends React.Component {
  componentWillMount() {
    const { subscriptionProps } = this.props;
    const { getSubscription, cancelSubscription } = subscriptionProps;
    getSubscription();
  }

  allStats = (trialStart, trialEnd, nextChargeOn, planId) => {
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
          planId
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
                    value={moment().format("DD MMM, YYYY")}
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

  resubscribeButton = (cards) => (
    <Col span={6} offset={11}>
      <Button
        onClick={() => {
          if (!cards || !cards.length) {
            return notification.warn({
              message: 'CARD',
              description: 'Please add a valid card to Re-Subscribe',
              top: 65
            });
          }
          // const { origin } = window.location;
          // window.location = `${origin}/stripe/resubscribe`

          deleteSubscription(subscriptionId).then((payload) => {
            console.log('Payload: ', { payload });
            getSubscription();
          });
        }}
        type="primary">
        Re-Subscribe
      </Button>
    </Col>
  )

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

  btnCancelSubscription = (deleteSubscription, getSubscription, subscriptionId) => (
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
        deleteSubscription(subscriptionId).then((payload) => {
          getSubscription();
        });
      }}
    >
      Cancel Subscription
    </Button>
  );

  showNextBillingDate = ({ active_subscription, cancelled_subscription, name, next_charge_on }) => {
    if ((active_subscription == null && cancelled_subscription == null)) {
      return null
    } else if (name ? name.includes('basic') : null) {
      return null
    } else if ((cancelled_subscription == null || active_subscription == null) && (name ? name.includes('basic') : null)) {
      return this.nextBillingStat(next_charge_on);
    } else {
      return null
    }
  }

  render() {
    const { subscriptionProps } = this.props;
    const { getSubscription, deleteSubscription, payment } = subscriptionProps;
    const { subscription } = payment || {};
    const { active_subscription, cancelled_subscription } = subscription || {};


    const { id: subscriptionId, plan, loading, trialStart = 'N/A', trialEnd = "N/A", nextChargeOn = "N/A", next_charge_on } = active_subscription == {} ? cancelled_subscription : active_subscription || {};
    const { name } = plan || {};

    if (loading) {
      return (
        <Skeleton active />
      )
    }

    return (
      <div>
        <Row type='flex'>
          <React.Fragment>
            <Col span={24}>
              {this.showNextBillingDate({ active_subscription, cancelled_subscription, name, next_charge_on })}
            </Col>
            <Col span={24}>{cancelled_subscription == null ? null : this.cancelStat(next_charge_on)}</Col>
            <Col span={24}>
              <div style={{ textAlign: "center" }}>
                {
                  (active_subscription == null)
                    ? (null)
                    : this.btnCancelSubscription(deleteSubscription, getSubscription, subscriptionId)
                }
              </div>
            </Col>
          </React.Fragment>
        </Row>
      </div>
    );
  }
}

export default Subscription;
