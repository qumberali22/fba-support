import React, { Component, Fragment } from 'react';
import { Spin, List, Icon } from 'antd';
class Grid extends Component {

  render() {
    const { pendingPoIndices } = this.props;
    const { fetchingOrderDetails, inventory_level_stats } = pendingPoIndices || {}
    const { stats_by_po_status } = inventory_level_stats || {}

    return (
      <Spin tip="Loading ..." spinning={fetchingOrderDetails}>
        {/* <h4>Po Stats</h4> */}
        <List
          header={<h4 style={{ fontWeight: 'bold', color: '#253E4C' }}>PO Stats</h4>}
          itemLayout='horizontal'
          size="small"
          dataSource={stats_by_po_status}
          bordered
          renderItem={item => (
            <List.Item
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ minWidth: '20px', marginTop: '0.2rem' }}>
                  {/* {item.location == "At 3PL" || item.location == "VENDOR" ?
                    <FontAwesomeIcon
                      icon='warehouse'
                    />
                    : */}
                  <Icon
                    type='amazon'
                  />
                  {/* } */}
                </div>
                {/* <div style={{ minWidth: '300px' }}> {item.level} </div> */}
                <div style={{ minWidth: '395px' }}> {item.name} </div>
                {/* <div style={{ minWidth: '230px' }}>{item.location}</div> */}
                {/* <div style={{ minWidth: '230px' }}></div> */}
                {/* <div style={{ minWidth: '270px' }}></div> */}
                <div style={{ minWidth: '250px' }}>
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

      </Spin>
    )
  }
}

export default Grid;
