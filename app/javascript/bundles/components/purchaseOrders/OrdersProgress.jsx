import React, { Component } from 'react';
import { Drawer, Tabs, Row, Col } from 'antd';

import PoStatusProgress from './OrdersProgressUpdatesGrid';
import LocationProgressUpdates from './LocationStats';

const { TabPane } = Tabs

class OrdersProgressGrid extends Component {

  changeTabHandler = (key) => {
    console.log('this is the key: ', key)
  }

  render() {

    const { close, openOrdersDrawer } = this.props
    // const { currentTab } = this.state
    return (
      <Drawer
        title="Orders Summary"
        width="70%"
        style={{ marginTop: '55px' }}
        visible={openOrdersDrawer}
        onClose={close}

      >
        {/* <Tabs defaultActiveKey={`${currentTab}`} onChange={this.changeTabHandler}>
          <TabPane tab="Po Statuses" key="1">
            <PoStatusProgress
              {...this.props}
              {...this.state}
            />
          </TabPane>

          <TabPane tab="Locations" key="2">
            <LocationProgressUpdates
              {...this.props}
              {...this.state}
            />
          </TabPane>
        </Tabs> */}
        <Row gutter={2}>
          <Col span={12}>
            <PoStatusProgress
              {...this.props}
              {...this.state}
            />
          </Col>
          <Col span={12}>
            <LocationProgressUpdates
              {...this.props}
              {...this.state}
            />
          </Col>
        </Row>
      </Drawer>
    )
  }
}


export default OrdersProgressGrid;


