import React from 'react';
import { Button, Tag, Icon, notification, Row, Col, Statistic, Skeleton } from 'antd';
import moment from 'moment';

class Subscription extends React.Component {

  componentWillMount() {
    const { subscriptionProps } = this.props;
    const { getSubscription, cancelSubscription } = subscriptionProps;
    getSubscription();
  }

  allStats = ({ trial_start, trial_end, next_charge_on, subscriptionId, trial_subscription_id, active_subscription, cancelled_subscription }, active_subscription_status) => {
    let trialStat, cancelStat;

    if ((subscriptionId == trial_subscription_id && trial_subscription_id)) {
      trialStat = <><Col span={6}>
        <div style={{ textAlign: "center" }}>
          <Statistic
            title="Trial Started At"
            value={moment(trial_start).format("DD MMM, YYYY")}
          />
        </div>
      </Col>
        <Col span={6}>
          <div style={{ textAlign: "center" }}>
            <Statistic
              title="Trial End at"
              value={moment(trial_end).format("DD MMM, YYYY")}
            />
          </div>
        </Col>
      </>
    }
    if (active_subscription == null && cancelled_subscription == null) {
      cancelStat = null
    } else if (cancelled_subscription) {
      cancelStat = <>
        <Col span={6}>
          <div style={{ textAlign: "center" }}>
            <Statistic
              title="Cancellation Date"
              value={moment().format("DD MMM, YYYY")}
            />
          </div>
        </Col></>
    }


    return (
      <React.Fragment>
        <Row gutter={[16, 16]}>
          {trialStat}
          {
            !active_subscription_status
              ? (
                <Col span={6}>
                  <div style={{ textAlign: "center" }}>
                    <Statistic
                      title="Next Billing Date"
                      value={moment(next_charge_on).format("DD MMM, YYYY")}
                    />
                  </div>
                </Col>)
              : null
          }
          {cancelStat}
        </Row>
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

  render() {
    const { subscriptionProps } = this.props;
    const { getSubscription, deleteSubscription, payment, current_user } = subscriptionProps || {};
    const { subscription } = payment || {};
    const { active_subscription, cancelled_subscription } = subscription || {};
    const { trial_subscription_id } = current_user || {}


    const { id: subscriptionId, loading, trial_end, trial_start, next_charge_on } = active_subscription == null ? cancelled_subscription || {} : active_subscription || {};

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
              {active_subscription !== null ?
                this.allStats({ trial_start, trial_end, next_charge_on, subscriptionId, trial_subscription_id, active_subscription, cancelled_subscription }, false)
                :
                this.allStats({ trial_start, trial_end, next_charge_on, subscriptionId, trial_subscription_id, active_subscription, cancelled_subscription }, true)
              }
            </Col>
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
