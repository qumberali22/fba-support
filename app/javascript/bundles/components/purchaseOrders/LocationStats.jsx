import React, { Component, Fragment } from 'react';
import { List } from 'antd';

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
          header={
            <div style={{ display: 'flex', justifyContent: 'space-between'}}>
              <h4 style={{ fontWeight: "bold", color: "#253E4C" }}>Location Stats</h4>
              <h5 style={{ fontWeight: "bold" }}>{stats_by_location[stats_by_location.length -1].name}: ${stats_by_location[stats_by_location.length -1].total_cost}</h5>
            </div>
          }
          itemLayout='horizontal'
          size="small"
          dataSource={stats_by_location}
          bordered
          renderItem={item => (
            item.name != 'Total' ? 
            <List.Item>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ minWidth: '20px', marginTop: '0.2rem' }}>
                  <FontAwesomeIcon
                    icon='warehouse'
                  />
                </div>
                <div style={{ minWidth: '350px', marginTop: '0.2rem' }}> {item.name} </div>
                <div style={{ minWidth: '100px' }}>
                  ${item.total_cost || 0}
                </div>
              </div>
            </List.Item >: <div/>
          )
          }
        />
      </Fragment>
    )
  }
}

export default LocationProgressUpdates