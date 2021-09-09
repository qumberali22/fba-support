import React, { Component } from 'react';
import { Drawer, Row, Col } from 'antd';

import PoStatusProgress from './OrdersProgressUpdatesGrid';
import LocationProgressUpdates from './LocationStats';

class OrdersProgressGrid extends Component {

  render() {
    const { close, openOrdersDrawer } = this.props
    return (
      <Drawer
        title="Purchase Orders Summary"
        width="80%"
        style={{ marginTop: '55px' }}
        visible={openOrdersDrawer}
        onClose={close}

      >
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


