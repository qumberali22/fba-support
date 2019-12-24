import React from 'react';
import { Card, Button, message, notification, PageHeader, Input, Row, Col, Statistic } from 'antd';
import moment from 'moment';

class Subscription extends React.Component {
  componentWillMount() {
    const { subscriptionProps } = this.props;
    const { getSubscription } = subscriptionProps;
    getSubscription();
  }

  render() {
    const { subscriptionProps } = this.props;
    const { payment } = subscriptionProps;
    const { subscription: { trialStart = 'N/A', trialEnd = "N/A", nextChargeOn = "N/A" } } = payment;

    return (
      <div>
        <Row style={{ marginTop: '20px'}}>
          { moment(trialStart).isValid() ?
            <React.Fragment>
              <Col span={6} offset={4}>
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
              <Col span={6}>
                <Statistic
                  title="Next Billing Date"
                  value={moment(nextChargeOn).format("DD MMM, YYYY")}
                />
              </Col>
            </React.Fragment>
          :
            <Col span={6} offset={10}>
              <Statistic
                  title="Next Billing Date"
                  value={moment(nextChargeOn).format("DD MMM, YYYY")}
                />
            </Col>
          }
        </Row>
      </div>
    );
  }
}

export default Subscription;
