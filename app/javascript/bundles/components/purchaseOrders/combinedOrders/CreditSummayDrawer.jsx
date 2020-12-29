import React from 'react';
import { Drawer, Spin, Row, Col } from 'antd';
import { round } from 'lodash';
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
      headerName: 'Order ID',
      field: 'order_id',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'PO #',
      field: 'po_code',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Charged',
      children: [
        {
          headerName: 'Total',
          field: 'charged_amount',
          width: 100,
          cellRenderer: ({ value }) => formatAmount(value)
        },
        {
          headerName: 'By Card',
          field: 'charged_by_card',
          width: 100,
          cellRenderer: ({ value }) => formatAmount(value)
        },
        {
          headerName: 'Credit Used',
          field: 'credit_used',
          width: 120,
          cellRenderer: ({ value }) => formatAmount(value)
        }
      ]
    },
    {
      headerName: 'Invoice Amount',
      field: 'warehouse_received_amount',
      width: 220,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: 'Credit',
      width: 170,
      cellRenderer: ({ data }) => {
        const { charged_amount, warehouse_received_amount } = data;
        const remaining = ((charged_amount || 0) - (warehouse_received_amount || 0));
        return formatAmount(remaining);
      }
    },
    {
      headerName: 'Credit Issued',
      field: 'credit_issued',
      width: 170,
      cellRenderer: ({ value }) => formatAmount(value)
    }
  ];
};

const calculateStats = (creditSummaryData) => {
  let chargedByCard = 0.0;
  let warehouseReceivedAmount = 0.0;
  let currentBalance = 0.0;

  creditSummaryData.map(({ charged_by_card, warehouse_received_amount }) => {
    chargedByCard += (charged_by_card || 0.0);
    warehouseReceivedAmount += (warehouse_received_amount || 0.0);
  });

  currentBalance = (chargedByCard || 0.0) - (warehouseReceivedAmount || 0.0);
  return {
    chargedByCard,
    warehouseReceivedAmount,
    currentBalance
  };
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
  console.log('Credit Summary is this: ', creditSummaryData);
  const { user } = drawerExtras || {};
  const columnDefinitions = getColumnDefinitions(props);
  const {
    chargedByCard,
    warehouseReceivedAmount,
    currentBalance
  } = calculateStats(creditSummaryData);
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
        width='80%'
        maskClosable={false}
        onClose={() => {
          closeDrawer(false);
          resetCreditSummaryData();
        }}
        visible={isCreditSummaryDrawerVisible}>
        <div id='mainDivForCombinedOrderDrawerGrid' style={{ height: '90%' }}>
          <Spin tip='Loading...' spinning={fetchingForCreditSummary}>
            <div className='ag-theme-balham' style={{ height: 'calc(100% - 24px)' }}>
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
            <div style={{ marginTop: '15px', textAlign: 'center' }}>
              <Row>
                <Col span={8}>
                  Charges By Credit Card:
                    <b> {formatAmount(chargedByCard)}</b>
                </Col>
                <Col span={8}>
                  Received Product Cost:
                    <b> {formatAmount(warehouseReceivedAmount)}</b>
                </Col>
                <Col span={8}>
                  Remaining Balance:
                    <b> {formatAmount(currentBalance)}</b>
                </Col>
              </Row>
            </div>
          </Spin>
        </div>
      </Drawer>
    </div>
  );
};

export default CreditSummayDrawer;