import React, { Component } from 'react';
import { List, Icon } from 'antd';

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { library } from "@fortawesome/fontawesome-svg-core";
import { faWarehouse } from "@fortawesome/free-solid-svg-icons";

library.add(faWarehouse)



class LocationProgressUpdates extends Component {

  render() {
    const { something } = this.props

    return (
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
        )
        }
      />
    )
  }
}

export default LocationProgressUpdates