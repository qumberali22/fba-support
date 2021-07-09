import React, { Component } from 'react';
import { Drawer, Spin } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import moment from 'moment';
import { round } from 'lodash'

class JournalPaymentHistoryDrawer extends Component {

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
      field: 'action_time',
      width: 150,
      cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
    },
    {
      headerName: 'Po #',
      field: 'po_name',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Action',
      field: 'action_type',
      width: 140,
      cellRenderer: ({ value }) => {
        if (value && value.includes('manual')) {
          return 'Manual Adjustment'
        } else if (value && value.includes('charge')) {
          return 'Sales Confirmation'
        } else if (value && value.includes('approve')) {
          return 'Received'
        } else {
          return 'N/A'
        }
      }
    },
    {
      headerName: 'Credit Before',
      field: '',
      width: 143,
      cellRenderer: ({ data }) => {
        const { credit_used, credit } = data || {};
        let value = Math.abs(credit_used) + credit;
        return this.formatAmount(value)
      }
    },
    {
      headerName: 'Action Amount',
      field: 'amount',
      width: 143,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Credit Changed',
      field: 'credit_used',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Credit After',
      field: 'credit',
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
    const { openPaymentHistoryDrawer, closePaymentHistoryDrawer, journal_payment_history } = this.props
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
                rowData={journal_payment_history}
                // rowData={[]}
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
      </Drawer>
    )
  }
};

export default JournalPaymentHistoryDrawer;