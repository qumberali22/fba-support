import React from 'react';
import { Drawer, Spin, Icon } from 'antd';
import { round, uniq } from 'lodash';
import { AgGridReact } from 'ag-grid-react';

let gridApi;
let columnApi;

const gridReady = (params) => {
  window.grid = params;
  gridApi = params.api;
  columnApi = params.columnApi;
}

const distroCostSetter = (params, props) => {
  const { mainGridApi, updateDistroCost, drawerExtras, mainGridNodeReference, getStatsByOrderId } = props;
  let { newValue, oldValue, node } = params;
  let isValueChanged = false;
  if (newValue) {
    newValue = parseFloat(newValue);
    oldValue = parseFloat(oldValue);
    if (newValue > 0 && newValue !== oldValue) {
      isValueChanged = true;
      const { id } = params.data;
      const { drawerTitle: orderId } = drawerExtras;

      updateDistroCost({
        id,
        orderId,
        distroCost: round(newValue, 2)
      }).then(({ payload }) => {
        if (payload) {
          node.data.asin_with_cost = payload;
          gridApi.redrawRows({
            rowNodes: [node]
          });
          mainGridApi.forEachNode((rowNode) => {
            if (rowNode.expanded && rowNode.data.order_id === orderId) {
              getStatsByOrderId(orderId, false).then(({ payload }) => {
                const { records, success, message } = payload;
                if (!success && message) {
                  notification.error({
                    description: message,
                    duration: 5,
                    top: 65
                  });
                } else {
                  mainGridNodeReference.successCallback(records);
                }
              });
            }
          });
        }
      });
    }
  }
  return isValueChanged;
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
      headerName: 'Product Title',
      field: 'name',
      width: 450,
      cellRenderer: ({ data }) => {
        const { small_image, name } = data || {};
        return `<img style='margin-right:10px' width='30px' height='30px' src='${small_image ? small_image : '/assets/no-image.png'}' />${name || 'N/A'}`;
      }
    },
    {
      headerName: 'ASIN',
      field: 'asin',
      width: 120,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'UPC',
      field: 'upc',
      width: 130,
      cellRenderer: ({value}) => value ? value : 'N/A'
    },
    {
      headerName: 'Distro Cost',
      field: 'asin_with_cost.cost',
      width: 140,
      pinned: 'right',
      editable: true,
      filter: false,
      cellRendererFramework: ({ value }) => {
        if (value && value >= 0) {
          value = parseFloat(value)
        }
        return (
          <div>
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px', marginRight: 10 }} />
            {(value && value >= 0) ? `$${round(value, 2)}` : 'N/A'}
          </div>
        );
      },
      valueSetter: (params) => distroCostSetter(params, props)
    },
    {
      headerName: 'Vendor SKUs',
      field: 'vendorskus',
      width: 220,
      cellRenderer: ({ value }) => value && value.length ? uniq(value).toString() : 'N/A'
    },
  ];
};

const PendingPoDrawer = (props) => {
  const {
    pendingPoIndices, 
    isPendingPoDrawerOpen,
    closeDrawer,
    fetchingPendingPoIndices,
    drawerExtras
  } = props;
  const { drawerTitle } = drawerExtras;
  const columnDefinitions = getColumnDefinitions(props);
  return (
    <div>
      <Drawer
        destroyOnClose
        style={{
          marginTop: '55px',
        }}
        bodyStyle={{ height: 'calc(100% - 55px)' }}
        title={
          <div>
            Edit Distro Cost for <b>{drawerTitle}</b>
          </div>
        }
        width='80%'
        maskClosable={false}
        onClose={closeDrawer}
        visible={isPendingPoDrawerOpen}>
          <div id='mainDivForCombinedOrderDrawerGrid' style={{ height: '90%' }}>
            <Spin tip='Loading...' spinning={fetchingPendingPoIndices}>
              <div className='ag-theme-balham' style={{ height: '100%' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={gridReady}
                  rowSelection='multiple'
                  deltaRowDataMode={false}
                  animateRows={true}
                  columnDefs={columnDefinitions}
                  rowData={pendingPoIndices}
                  rowHeight={30}
                  getRowNodeId={({ id }) => id}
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

export default PendingPoDrawer;