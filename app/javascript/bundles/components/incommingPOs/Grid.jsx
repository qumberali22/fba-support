import React, { Component, Fragment } from 'react';
import { Tabs, Spin, Row, Col, Card, Statistic } from 'antd';
import IncommingGrid from './incommingPOs';
import ArrivalGrid from './Arrivals';
import { camelCase } from 'lodash';

const { TabPane } = Tabs;



class Grid extends Component {

  componentDidMount() {
    const { getAddresses, getReceivingStats, getUsers, getAllUsers } = this.props;
    getAddresses();
    getAllUsers();
    getReceivingStats();
    getUsers();
  }

  tabChangeHandler = (key) => {
    const { getAddresses, getReceivingStats, getUsers, getArrivedData } = this.props;
    if (key == 1) {
      getAddresses();
      getUsers();
      getReceivingStats();
    } else {
      getArrivedData();
    }

  }

  render() {

    const { fetchingStats, stats } = this.props || {};
    const { checked_in_pos, checked_in_today, checked_in_units, received_today } = stats || {};


    return (

      <Fragment>
        <div style={{ margin: '1rem 0', padding: '0 0.2rem' }}>
          <Spin spinning={fetchingStats} tip="Loading ....." size="small">
            <Row gutter={12}>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="Units Arrived In (Not Received)" value={checked_in_units ? checked_in_units : 0} />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="PO Arrived In (Not Received)" value={checked_in_pos ? checked_in_pos : 0} />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="Daily Received" value={received_today ? received_today : 0} />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="Daily Arrived In Units" value={checked_in_today ? checked_in_today : 0} />
                </Card>
              </Col>
            </Row>
          </Spin>
        </div>
        <div id="something" style={{ height: 'calc(100% - 87px)' }} className="what_the_hell">
          <Tabs
            defaultActiveKey="1"
            onChange={this.tabChangeHandler}
            style={{ height: '100%' }}
          >
            <TabPane tab="Incomming" key="1" className="some" >
              <IncommingGrid
                {...this.props}
              />
            </TabPane>
            <TabPane tab="Arrived In" key="2">
              <ArrivalGrid
                {...this.props}
              />
            </TabPane>
          </Tabs>
        </div>
      </Fragment>
    )
  }
}

export default Grid;