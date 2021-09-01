import React, { Component } from 'react';
import { PageHeader, Select, Spin, Drawer, List, Button, Icon } from 'antd';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { library } from "@fortawesome/fontawesome-svg-core";
import { faWarehouse } from "@fortawesome/free-solid-svg-icons";

library.add(faWarehouse);

const { Option } = Select

class Grid extends Component {

  state = {
    count: 15,
    users: [
      {
        id: 1,
        full_name: 'Philip Millic',
        email: 'steven@dailydistro.com'
      },
      {
        id: 2,
        full_name: 'Steven r',
        email: 'steven@wraithco.com'
      },
      {
        id: 3,
        full_name: 'Jason Bourne',
        email: 'jasonbourn12@gmail.com'
      },
    ],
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

  render() {
    const { openOrdersDrawer, close } = this.props
    let payment_history = [];
    let usersList = this.state.users.map((user) => {
      return <Option key={user.id} value={user.id} label={`${user.full_name}${user.email}`}>
        <div>
          <div>
            {user.full_name}
          </div>
          <div>
            {user.email}
          </div>
        </div>
      </Option>
    })

    for (let i = 0; i < this.state.count; i++) {

      let data = {
        level: this.state.something[i].level,
        total_units: this.state.something[i].total_units,
        toal_cost: this.state.something[i].total_cost
      }
      payment_history.push(data)
    }

    return (

      <Drawer
        title="Orders Progress Update"
        width="70%"
        style={{ marginTop: '55px' }}
        visible={openOrdersDrawer}
        onClose={close}
      >
        <List
          itemLayout='horizontal'
          size="small"
          dataSource={this.state.something}
          bordered
          renderItem={item => (
            <List.Item
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ minWidth: '28px', marginTop: '0.2rem' }}>
                  {item.location == "At 3PL" || item.location == "VENDOR" ?
                    <FontAwesomeIcon
                      icon='warehouse'
                    />
                    :
                    <Icon
                      type='amazon'
                    />
                  }
                </div>
                <div style={{ minWidth: '300px' }}> {item.level} </div>
                {/* <div style={{ minWidth: '230px' }}>{item.location}</div> */}
                <div style={{ minWidth: '230px' }}></div>
                <div style={{ minWidth: '270px' }}></div>
                <div style={{ minWidth: '230px' }}>
                  ${item.total_cost}
                </div>
              </div>
            </List.Item>
          )}
        />
      </Drawer>
    )
  }
}

export default Grid;
