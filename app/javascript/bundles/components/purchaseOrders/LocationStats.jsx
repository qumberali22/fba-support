import React, { Component, Fragment } from 'react';
import { List, Icon } from 'antd';

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { library } from "@fortawesome/fontawesome-svg-core";
import { faWarehouse } from "@fortawesome/free-solid-svg-icons";

library.add(faWarehouse)



class LocationProgressUpdates extends Component {

  render() {
    const { pendingPoIndices } = this.props
    const { inventory_level_stats, } = pendingPoIndices || {}
    const { stats_by_location } = inventory_level_stats || {}

    return (
      <Fragment>
        <List
          header={<h4 style={{ fontWeight: 'bold', color: '#253E4C' }}>Location Stats</h4>}
          itemLayout='horizontal'
          size="small"
          dataSource={stats_by_location}
          bordered
          renderItem={item => (
            <List.Item
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ minWidth: '20px', marginTop: '0.2rem' }}>
                  {/* {item.location == "At 3PL" || item.location == "VENDOR" ? */}
                  <FontAwesomeIcon
                    icon='warehouse'
                  />
                  {/* : */}
                  {/* <Icon
                  type='amazon'
                /> */}
                  {/* } */}
                </div>
                {/* <div style={{ minWidth: '300px' }}> {item.level} </div> */}
                <div style={{ minWidth: '395px' }}> {item.name} </div>
                {/* <div style={{ minWidth: '230px' }}>{item.location}</div> */}
                {/* <div style={{ minWidth: '230px' }}></div> */}
                {/* <div style={{ minWidth: '270px' }}></div> */}
                <div style={{ minWidth: '50px' }}>
                  ${item.total_cost}
                </div>
              </div>
            </List.Item >
          )
          }
        />
      </Fragment>
    )
  }
}

export default LocationProgressUpdates