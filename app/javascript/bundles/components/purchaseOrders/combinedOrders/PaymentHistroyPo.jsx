import React, { useState } from 'react';
import { Drawer, Spin, Tabs } from 'antd';
import { AgGridReact, } from 'ag-grid-react';
import moment from 'moment';
import { round } from 'lodash';

const { TabPane } = Tabs;

let gridApi;
let columnApi;

const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const getColumnDefinitions = (props) => {
  return [
    {
      headerName: 'Date',
      field: 'action_time',
      width: 160,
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
      cellRenderer: ({ value, data }) => {
        const { action_type } = data || {};
        if (action_type == "charge") {
          let amount;
          if (value || value === 0) {
            amount = round(value, 2).toFixed(2);
            amount = `$${amount}`;
          }
          return amount;
        } else {
          return ''
        }
      }
    },
    {
      headerName: 'Invoice Amount',
      field: 'charge_by_qb',
      width: 135,
      cellRenderer: ({ value, data }) => {
        const { action_type } = data || {};
        let amount;
        if (action_type == "charge") {
          if (value || value === 0) {
            amount = round(value, 2).toFixed(2);
            amount = `$${amount}`;
          }
          return amount;
        } else {
          return ''
        }
      }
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
              return `Manual Adjustment: ${amount ? amount : ''}` + `${amount ? '$' : ''}`
            } else if (value && value.includes('charge')) {
              return `Sales Confirmation: ${amount ? amount : ''}` + `${amount ? '$' : ''}`
            } else {
              return `Received: ${amount ? amount : ''}` + `${amount ? '$' : ''}`
            }
          }
        },
        {
          headerName: 'By QB',
          field: 'charge_by_qb',
          width: 120,
          cellRenderer: ({ value }) => formatAmount(value)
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
}

const PaymentHistroyDrawer = (props) => {
  const {
    closeDrawer,
    visible,
    paymentHistoryData,
    fetchingForPaymentHistory
  } = props;

  const columnDefinitions = getColumnDefinitions(props);
  const defaultColDef = {
    resizable: true,
    sortable: false
  }

  const gridReady = (params) => {
    window.grid = params;
    gridApi = params.api;
    columnApi = params.columnApi;
  }

  return (
    <div id='mainDivForCombinedOrderDrawerGrid' style={{ height: '90%' }}>
      <Spin tip='Loading...' spinning={fetchingForPaymentHistory}>
        <div className='ag-theme-balham' style={{ height: 'calc(100% - 24px)' }}>
          <AgGridReact
            reactNext={true}
            onGridReady={gridReady}
            rowSelection='multiple'
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={columnDefinitions}
            rowData={paymentHistoryData}
            rowHeight={30}
            // getRowNodeId={({ po_code }) => po_code}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
            defaultColDef={defaultColDef}
          />
        </div>
      </Spin>
    </div>
  )
}

export default PaymentHistroyDrawer;