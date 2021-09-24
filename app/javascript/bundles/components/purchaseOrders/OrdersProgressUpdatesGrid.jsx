import React, { Component } from 'react';
import { Spin, List, Icon } from 'antd';
class Grid extends Component {

  render() {
    const { pendingPoIndices } = this.props;
    const { fetchingOrderDetails, inventory_level_stats } = pendingPoIndices || {}
    const { stats_by_po_status } = inventory_level_stats || {}

    return (
      <Spin tip="Loading ..." spinning={fetchingOrderDetails}>
        <List
          header={
            <div style={{ display: 'flex', justifyContent: 'space-between'}}>
              <h4 style={{ fontWeight: "bold", color: "#253E4C" }}>PO Stats</h4>
              <h5 style={{ fontWeight: "bold" }}>{stats_by_po_status[stats_by_po_status.length -1].name}: ${stats_by_po_status[stats_by_po_status.length -1].total_cost}</h5>
            </div>
          }
          itemLayout='horizontal'
          size="small"
          dataSource={stats_by_po_status}
          bordered
          renderItem={item => (
            item.name != 'Total' ?
            <List.Item>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <div style={{ minWidth: '20px', marginTop: '0.2rem' }}>
                  <Icon
                    type='amazon'
                  />
                </div>
                <div style={{ minWidth: '350px' }}> {item.name} </div>
                <div style={{ minWidth: '100px' }}>
                  ${item.total_cost}
                </div>
              </div>
            </List.Item > : <div/> 
          )}
        />
      </Spin>
    )
  }
}

export default Grid;
