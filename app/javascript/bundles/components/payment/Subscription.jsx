import React from 'react';
import { Button, Tag, Icon, notification, Row, Col, Statistic, Skeleton, Spin } from 'antd';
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
        <Row>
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

  showRetryInvoice = (name, subscription_id, trial_end, qb_charge_id, charge_status) => {
    const { subscriptionProps } = this.props
    const { retryInvoice, getSubscription } = subscriptionProps || {}
    const todayDate = moment().diff(trial_end, 'minutes')

    if ((name == 'Premium' && qb_charge_id == null && todayDate > 0)) {
      return (
        <Button
          type="danger"
          style={{
            hight: '40px',
            marginTop: '20px',
            marginLeft: '1.8rem',
            backgroundColor: '#f5222d',
            color: '#fff'
          }}
          onClick={() => { retryInvoice(subscription_id).then((({ payload: { success } }) => success ? getSubscription() : null)) }}
        >
          Retry Invoice
        </Button>
      )
    } else if (qb_charge_id) {
      if (charge_status !== 'CAPTURED') {
        return (
          <Button
            type="danger"
            style={{
              hight: '40px',
              marginTop: '20px',
              marginLeft: '1.8rem',
              backgroundColor: '#f5222d',
              color: '#fff'
            }}
            onClick={() => { retryInvoice(subscription_id).then((({ payload: { success } }) => success ? getSubscription() : null)) }}
          >
            Retry Invoice
          </Button>
        )
      } else {
        return
      }
    } else {
      return
    }
  }

  render() {
    const { subscriptionProps } = this.props;
    const { getSubscription, deleteSubscription, payment, current_user, } = subscriptionProps || {};
    const { subscription, subscriptionLoading } = payment || {};
    const { active_subscription, cancelled_subscription } = subscription || {};
    const { trial_subscription_id } = current_user || {}


    const { id: subscriptionId, loading, trial_end, trial_start, next_charge_on, plan, qb_charge_id, charge_status } = active_subscription == null ? cancelled_subscription || {} : active_subscription || {};
    const { name } = plan || {};

    if (loading) {
      return (
        <Skeleton active />
      )
    }

    return (
      <div>
        <Spin tip="Loading ..." spinning={subscriptionLoading}>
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
                  {
                    this.showRetryInvoice(name, subscriptionId, trial_end, qb_charge_id, charge_status)
                  }
                </div>
              </Col>
            </React.Fragment>
          </Row>
        </Spin>
      </div>
    );
  }
}

export default Subscription;
