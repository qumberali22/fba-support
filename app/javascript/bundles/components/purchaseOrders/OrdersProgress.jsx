import React, { Component } from 'react';
import { Drawer, Tabs } from 'antd';

import PoStatusProgress from './OrdersProgressUpdatesGrid';
import LocationProgressUpdates from './LocationStats';

const { TabPane } = Tabs

class OrdersProgressGrid extends Component {

  state = {
    currentTab: 1,
    something: [
      { level: 'Sent to Client For Approval', total_units: 30, total_cost: 300, location: 'At Amazon' },
      { level: 'Order Submitted to Vendor', total_units: 20, total_cost: 200, location: '' },
      { level: 'Pending Payment', total_units: 10, total_cost: 100, location: '3PL' },
      { level: 'Order Payed(Waiting On Shipment)', total_units: 15, total_cost: 150, location: '' },
      { level: 'Order Pending Shipment with Vendor', total_units: 17, total_cost: 170, location: 'At 3PL' },
      { level: 'Order Shipped by Vendor(Invoice Retrieved)', total_units: 19, total_cost: 190, location: '' },
      { level: 'Order Pending at 3PL(Ready for Recon)', total_units: 21, total_cost: 210, location: '' },
      { level: 'Inbound to Amazon FBA', total_units: 23, total_cost: 230, location: '' },
      { level: 'Order Cancelled', total_units: 24, total_cost: 240, location: '' },
      { level: 'At Vendor', total_units: 27, total_cost: 270, location: 'VENDOR' },
      { level: 'In transit to 3PL', total_units: 2, total_cost: 20, location: 'VENDOR' },
      { level: 'At 3PL Arrived', total_units: 11, total_cost: 110, location: '3PL' },
      { level: 'On Working Spiment-Received', total_units: 13, total_cost: 130, location: '3PL' },
      { level: 'Inbound Amazon', total_units: 31, total_cost: 310, location: 'At Amazon' },
      { level: 'Reserved', total_units: 32, total_cost: 320, location: 'At Amazon' },
    ]
  }


  changeTabHandler = (key) => {
    console.log('this is the key: ', key)
  }

  render() {

    const { close, openOrdersDrawer } = this.props
    const { currentTab } = this.state
    return (
      <Drawer
        title="Orders Progress Update"
        width="70%"
        style={{ marginTop: '55px' }}
        visible={openOrdersDrawer}
        onClose={close}

      >
        <Tabs defaultActiveKey={`${currentTab}`} onChange={this.changeTabHandler}>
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
        </Tabs>
      </Drawer>
    )
  }
}


export default OrdersProgressGrid;


