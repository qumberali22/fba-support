import React, { useState } from 'react';
import { Drawer, Spin, } from 'antd';
import { AgGridReact, } from 'ag-grid-react';
import moment from 'moment';
import { round } from 'lodash';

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
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'PO #',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'PO Amount',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Invoice Amount',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Payment',
      children: [
        {
          headerName: 'Credit Before',
          field: '',
          width: 143,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Action',
          field: '',
          width: 160,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'By QB',
          field: '',
          width: 120,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Credit Changed',
          field: '',
          width: 143,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Credit After',
          field: '',
          width: 130,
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
      onClose={() => {
        closeDrawer(false);
      }}
      visible={visible}>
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
    </Drawer>
  )
}

export default PaymentHistroyDrawer;