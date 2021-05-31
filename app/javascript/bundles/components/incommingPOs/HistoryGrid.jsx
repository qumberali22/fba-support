import React, { Component } from 'react';
import { Spin } from 'antd'

import { AgGridReact } from 'ag-grid-react'


class HistoryGrid extends Component {


  columnDefinitions = [
    {
      headerName: 'Received At',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Sellable',
          field: '',
          width: 110,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Un-Sellable',
          field: '',
          width: 110,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        }
      ],
    },
    {
      headerName: 'Location',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
  ];


  defaultColDef = {
    resizable: true
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }





  render() {
    return (
      <div>
        <Spin tip='Loading...' spinning={false} style={{ paddingTop: '2rem' }}>
          <div className='ag-theme-balham' style={{ height: 'calc(100vh - 340px)' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              // rowData={pending_pos}
              rowData={[]}
              rowHeight={30}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              defaultColDef={this.defaultColDef}
            />
          </div>
        </Spin>
      </div>
    )
  }
}

export default HistoryGrid;