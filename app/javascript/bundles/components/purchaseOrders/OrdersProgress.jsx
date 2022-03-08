import React, { Component } from 'react';
import { Drawer, Row, Col, Button, Tooltip } from 'antd';

import PoStatusProgress from './OrdersProgressUpdatesGrid.jsx';
import LocationProgressUpdates from './LocationStats.jsx';
import { exportStatsAsXlsx } from '../../../bundles/actions/utils/export';
class OrdersProgressGrid extends Component {

  handleExportAsXslx = () => {

    const { pendingPoIndices } = this.props;
    const { inventory_level_stats } = pendingPoIndices || {};
    const { stats_by_po_status, stats_by_location } = inventory_level_stats || {};

    if (!stats_by_po_status || !stats_by_po_status.length) return;
    if (!stats_by_location || !stats_by_location.length) return;

    exportStatsAsXlsx([
      {
        po_gridData: stats_by_po_status,
        po_columns: ['PO Stats', 'Cost'],
        po_sheetName: 'PO_Stats',
        fileName: `Stats_${Date.now()}`,
      },
      {
        loc_gridData: stats_by_location,
        loc_columns: ['Location Stats', 'Cost'],
        loc_sheetName: 'Location_Stats',
      }]);

  }

  render() {
    const { close, openOrdersDrawer } = this.props
    return (
      <Drawer
        title="Purchase Orders Summary"
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Purchase Orders Summary</span>
            <Tooltip title='Export as xlsx'>
              <Button
                style={{ marginRight: '30px' }}
                type='primary'
                onClick={this.handleExportAsXslx}
                icon='export'
              />
            </Tooltip>
          </div>
        }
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


