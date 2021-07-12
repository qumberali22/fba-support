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
      width: 120,
      cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
    },
    {
      headerName: 'PO #',
      field: 'po_name',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'PO Amount',
      field: 'amount',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Invoice Amount',
      field: 'charge_by_qb',
      width: 135,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Payment',
      children: [
        {
          headerName: 'Credit Before',
          field: 'credit_before',
          width: 143,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Action',
          field: 'action_type',
          width: 160,
          cellRenderer: ({ value, data }) => {
            const { amount } = data || {}
            if (value && value.includes('manual')) {
              return `Manual Adjustment: ${amount ? amount : null}$`
            } else if (value && value.includes('charge')) {
              return `Sales Confirmation: ${amount ? amount : null}$`
            } else {
              return `Received: ${amount ? amount : null}$`
            }
          }
        },
        {
          headerName: 'By QB',
          field: 'charge_by_qb',
          width: 90,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'Credit Changed',
          field: 'credit_used',
          width: 143,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Credit After',
          field: 'credit',
          width: 113,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        }
      ]
    },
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