import React from 'react';
import { Drawer, Spin } from 'antd';
import { round } from 'lodash';
import moment from 'moment';
import { AgGridReact } from 'ag-grid-react';

let gridApi;
let columnApi;

const gridReady = (params) => {
  window.grid = params;
  gridApi = params.api;
  columnApi = params.columnApi;
}

const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const sideBar = {
  toolPanels: [{
    id: 'columns',
    labelDefault: 'Columns',
    labelKey: 'columns',
    iconKey: 'columns',
    toolPanel: 'agColumnsToolPanel',
    toolPanelParams: {
      suppressPivots: true,
      suppressPivotMode: true,
      suppressValues: true
    }
  }],
  defaultToolPanel: false
};

const defaultColDef = {
  resizable: true,
  sortable: false
}

const getColumnDefinitions = (props) => {
  return [
    {
      headerName: 'PO #',
      field: 'po_code',
      width: 170,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Total Charged',
      field: 'charged_amount',
      width: 170,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: 'Charged by Card',
      field: 'charged_by_card',
      width: 170,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: 'Credit Used',
      field: 'credit_used',
      width: 170,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: 'Warehouse Received Amount',
      field: 'warehouse_received_amount',
      width: 220,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: 'Credit Issued',
      field: 'credit_issued',
      width: 170,
      cellRenderer: ({ value }) => formatAmount(value)
    }
  ];
};

const CreditSummayDrawer = (props) => {
  const {
    closeDrawer,
    isCreditSummaryDrawerVisible,
    drawerExtras,
    fetchingForCreditSummary,
    creditSummaryData,
    resetCreditSummaryData
  } = props;
  const { user } = drawerExtras || {};
  const columnDefinitions = getColumnDefinitions(props);
  return (
    <div>
      <Drawer
        destroyOnClose={true}
        style={{
          marginTop: '55px',
        }}
        bodyStyle={{ height: 'calc(100% - 55px)' }}
        title={
          <div>
            Credit Summary for <b>{user && user.full_name ? user.full_name : 'N/A'}</b>
          </div>
        }
        width='70%'
        maskClosable={false}
        onClose={() => {
          closeDrawer(false);
          resetCreditSummaryData();
        }}
        visible={isCreditSummaryDrawerVisible}>
          <div id='mainDivForCombinedOrderDrawerGrid' style={{ height: '90%' }}>
            <Spin tip='Loading...' spinning={fetchingForCreditSummary}>
              <div className='ag-theme-balham' style={{ height: '100%' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={gridReady}
                  rowSelection='multiple'
                  deltaRowDataMode={false}
                  animateRows={true}
                  columnDefs={columnDefinitions}
                  rowData={creditSummaryData}
                  rowHeight={30}
                  getRowNodeId={({ po_code }) => po_code}
                  pagination={false}
                  suppressRowClickSelection={true}
                  suppressPaginationPanel={true}
                  suppressScrollOnNewData={true}
                  sideBar={sideBar}
                  defaultColDef={defaultColDef}
                />
              </div>
            </Spin>
          </div>
        </Drawer>
    </div>
  );
};

export default CreditSummayDrawer;