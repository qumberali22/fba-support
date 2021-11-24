import React, { Component } from 'react';
import { Drawer } from 'antd';
import { AgGridReact } from 'ag-grid-react';

class OrderItemsGrid extends Component {

  columnDefinitions = [
    {
      headerName: 'Title',
      field: 'title',
      width: 250,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'SKU',
      field: 'sku',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Status',
      field: 'status',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Quantity',
      field: 'quantity',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'sourceOrderId',
      field: 'supplierOrder.sourceOrderId',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'source',
      field: 'supplierOrder.source',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }
  ];

  defaultColDef = {
    resizable: true,
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  render() {
    const { isOrderItemsDrawerVisible, closeOrderItemsDrawer, selectedOrder } = this.props || {};

    return (
      <div style={{ height: isOrderItemsDrawerVisible ? '100%' : '0px' }}>
        <Drawer
          title="Order Items"
          closable={true}
          style={{
            marginTop: '55px',
          }}
          width='55%'
          placement="right"
          bodyStyle={{ height: 'calc(100% - 55px)' }}
          onClose={closeOrderItemsDrawer}
          visible={isOrderItemsDrawerVisible}
          destroyOnClose={true}
        >
          <div className='ag-theme-balham' style={{ height: 'calc(100vh - 137px)', paddingTop: '1.5rem' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={selectedOrder && selectedOrder.orderItems}
              rowHeight={30}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              defaultColDef={this.defaultColDef}
            />
          </div>
        </Drawer>
      </div>
    )
  }
}

export default OrderItemsGrid;
