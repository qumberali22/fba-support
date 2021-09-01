import React, { Component, Fragment } from 'react';
import { PageHeader, Select, Spin, Drawer, List, Button, Icon, Collapse } from 'antd';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { library } from "@fortawesome/fontawesome-svg-core";
import { faWarehouse } from "@fortawesome/free-solid-svg-icons";

library.add(faWarehouse);

const { Option } = Select
const { Panel } = Collapse
class Grid extends Component {

  state = {
    count: 15,
    selectKey: 1,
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

  }

  showCollapseComponent = () => {
    const { something } = this.props
    return (
      something.map((obj, index) => {
        return (
          <Collapse
            style={{ marginBottom: '0.3rem' }}
            defaultActiveKey={[`${this.state.count}`]}
            expandIconPosition="right"
          >
            {/* <Panel header={`${obj.level}`} key={index + 1} extra={this.generateExtra(obj)}> */}
            <Panel header={this.generateLevel(obj)} key={index + 1} extra={this.generateExtra(obj)}>
              <div>{obj.level}</div>
            </Panel>
          </Collapse>
        )
      })
    )
  }

  generateLevel = (obj) => {
    return (
      obj.location == "At 3PL" || obj.location == "VENDOR" ?
        <div>
          <FontAwesomeIcon
            style={{ marginTop: '0.2rem', paddingRight: '0.5rem' }}
            icon='warehouse'
          />
          {obj.level}
        </div>
        :
        <div>
          <Icon style={{ marginTop: '0.2rem', paddingRight: '0.5rem' }} type="amazon" />
          {obj.level}
        </div>
    )
  }

  generateExtra = (obj) => {
    return (
      <div style={{ marginTop: '-2rem' }}>${obj.total_cost}</div>
    )
  }

  render() {
    const { openOrdersDrawer, close, something } = this.props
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

    // for (let i = 0; i < this.state.count; i++) {

    //   let data = {
    //     level: this.state.something[i].level,
    //     total_units: this.state.something[i].total_units,
    //     toal_cost: this.state.something[i].total_cost
    //   }
    //   payment_history.push(data)
    // }

    return (
      // <Fragment>
      // {
      // this.showCollapseComponent()

      // }
      // </Fragment >
      <List
        itemLayout='horizontal'
        size="small"
        dataSource={something}
        bordered
        renderItem={item => (
          <List.Item
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <div style={{ minWidth: '20px', marginTop: '0.2rem' }}>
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
              {/* <div style={{ minWidth: '270px' }}></div> */}
              <div style={{ minWidth: '230px' }}>
                ${item.total_cost}
              </div>
            </div>
          </List.Item >
          //         )
          // }
          //       /> 
        )
        }
      />
    )
  }
}

export default Grid;
