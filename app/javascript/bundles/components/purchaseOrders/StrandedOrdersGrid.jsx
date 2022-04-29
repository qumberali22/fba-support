import React, { Component } from 'react';
import { Drawer, Input, Tooltip, Icon } from 'antd';
import { AgGridReact } from 'ag-grid-react';

class StrandedOrdersGrid extends Component {

  componentDidMount() {
    const { getStrandedOrders } = this.props || {};
    getStrandedOrders();
  }
  
  columnDefinitions = [
    {
      headerName: 'Customer Name',
      field: 'customerName',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Marketplace Order Id',
      field: 'purchaseOrderId',
      width: 180,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'SSID',
      field: 'ssId',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Source Order Id',
      field: 'sourceOrderId',
      width: 180,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Developr Status',
      field: 'developerStatus',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Note',
      field: 'note',
      width: 350,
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

  searchStrandedOrders = _.debounce(function (event) {
    const { addToFilters, getStrandedOrders } = this.props || {};
    const searchText = event.target.value;
    const data = {
      field: "searchText",
      operator: "contains",
      value: searchText
    }
    addToFilters(data);
    getStrandedOrders();
  }, 500);

  render() {
    const { isStrandedOrdersDrawerVisible, closeStrandedOrdersDrawer, strandedOrders, getStrandedOrders } = this.props || {};

    return (
      <div style={{ height: isStrandedOrdersDrawerVisible ? '100%' : '0px' }}>
        <Drawer
          title="Stranded Orders"
          closable={true}
          style={{
            marginTop: '55px',
          }}
          width='70%'
          placement="right"
          bodyStyle={{ height: 'calc(100% - 55px)' }}
          onClose={closeStrandedOrdersDrawer}
          visible={isStrandedOrdersDrawerVisible}
          destroyOnClose={true}
        >
          <div className='ag-theme-balham' style={{ height: 'calc(100vh - 200px)' }}>
            <div className="ag-theme-balham" style={{ height: '40px', display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Input
                suffix={
                  <Tooltip title="Purchase Order Id / Customer Order Id / Source Order Id / Sale Support Id / Customer Name">
                    <Icon type="question-circle" />
                  </Tooltip>
                }
                ref={el => this.searchInput = el}
                key="1"
                onChange={(e) => {
                  e.persist();
                  this.searchStrandedOrders(e);
                }}
                placeholder="Search Order"
                style={{ width: 200 }}
              />
            </div>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={strandedOrders && strandedOrders}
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

export default StrandedOrdersGrid;
