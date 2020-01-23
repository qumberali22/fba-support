import React, { Component } from 'react'
import { Drawer, Spin, Tooltip, Button, Icon } from 'antd';
import { AgGridReact } from 'ag-grid-react';

export default class AddToShipmentModal extends Component {
  columnDefinitions = [
    {
      headerName: 'User',
      field: 'user_name',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Shipment',
      field: 'shipment_id',
      width: 150,
      sortable: true,
    }, {
      headerName: 'Destination',
      field: 'destination_fulfillment_center_id',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'SKU Count',
      field: 'sku_count',
      width: 150
    }, {
      headerName: 'Actions',
      pinned: 'right',
      width: 90,
      cellRendererFramework: ({ node, data }) => {
        return (
          <div>
            <Tooltip title='Add to Shipment'>
              <Button
                onClick={() => this.setState({ isModalOpen: true })}
                style={{ width: 35, marginRight: 5 }}
                size='small'>
                <Icon type='car' />
              </Button>
            </Tooltip>
          </div>
        );
      }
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
    const { isDrawerOpen, addToShipment, handleDrawerClose } = this.props;
    const { shipments, total, fetching } = addToShipment || {};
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
          <Spin tip='Loading...' spinning={false}>
            <div className='ag-theme-balham' style={{ height: 'calc(100vh - 158px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                rowData={shipments}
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
