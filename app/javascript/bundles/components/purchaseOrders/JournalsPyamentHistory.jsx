import React, { Component } from 'react';
import { Drawer, Spin } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import moment from 'moment';




class JournalPaymentHistoryDrawer extends Component {

  componentDidMount() {
    console.log('what the hell is this ');
  }


  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  columnDefinitions = [
    {
      headerName: 'Date',
      field: '',
      width: 150,
      cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
    },
    {
      headerName: 'Po #',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Action',
      field: '',
      width: 140,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Credit Before',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Total Amount',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Credit Used',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Credit After',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }
  ]

  defaultColDef = {
    resizeable: true
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }



  render() {
    const { openPaymentHistoryDrawer, closePaymentHistoryDrawer } = this.props
    return (
      <Drawer
        destroyOnClose={true}
        style={{
          marginTop: '55px',
        }}
        bodyStyle={{ height: 'calc(100% - 31px)' }}
        title={
          <div>
            Payment History
        </div>
        }
        width='80%'
        maskClosable={false}
        onClose={closePaymentHistoryDrawer}
        visible={openPaymentHistoryDrawer}
      >
        <div id="JournalPaymentHistoryGrid" style={{ height: '90%' }}>
          <Spin tip='Loading...' spinning={false}>
            <div className='ag-theme-balham' style={{ height: 'calc(100% - 24px)' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                // rowData={paymentHistoryData}
                rowData={[]}
                rowHeight={30}
                // getRowNodeId={({ po_code }) => po_code}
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

    )
  }
};


export default JournalPaymentHistoryDrawer;