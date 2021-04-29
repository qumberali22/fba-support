import React, { useState } from 'react';
import { Drawer, Spin, } from 'antd';
import { AgGridReact, } from 'ag-grid-react';
import moment from 'moment'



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
      headerName: 'Id',
      field: 'pending_po_index_id',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Action Type',
      field: 'action_type',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Action Time',
      field: 'action_time',
      width: 150,
      cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
    },
    {
      headerName: 'Credit',
      field: 'credit',
      width: 120,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: 'Credit Used',
      field: 'credit_used',
      width: 130,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: 'Amount',
      field: 'amount',
      width: 130,
      cellRenderer: ({ value }) => formatAmount(value)
    }
  ];
};

const PaymentHistroyDrawer = (props) => {
  const {
    closeDrawer,
    visible,
    paymentHistoryData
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
        <Spin tip='Loading...' spinning={false}>
          <div className='ag-theme-balham' style={{ height: 'calc(100% - 24px)' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={columnDefinitions}
              rowData={paymentHistoryData}
              // rowData={[]}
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