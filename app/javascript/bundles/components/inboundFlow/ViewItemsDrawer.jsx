import React, { Component } from 'react'
import { Drawer, Spin, Tooltip, Button, Icon } from 'antd';
import { AgGridReact } from 'ag-grid-react';

export default class AddToShipmentModal extends Component {
  columnDefinitions = [
    {
      headerName: 'Seller SKU',
      field: 'seller_sku',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Quantity Shipped',
      field: 'quantity_shipped',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Date Expiry',
      field: 'expired_date',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    }
  ];

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  render() {
    const { fetching, isDrawerOpen, inboundShipmentItems = [], handleDrawerClose } = this.props;
    return (
      <Drawer
        width={700}
        title='Shipment Items'
        visible={isDrawerOpen}
        onClose={handleDrawerClose}
        style={{
          marginTop: '55px',
        }}
      >
        <div>
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: 'calc(100vh - 158px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                rowData={inboundShipmentItems}
                rowHeight={30}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                defaultColDef={this.defaultColDef}
              />
            </div>
          </Spin>
        </div>
      </Drawer>
    );
  }
}
