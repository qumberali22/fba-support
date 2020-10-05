import React from 'react';
import { Drawer, Spin, Icon } from 'antd';
import { AgGridReact } from 'ag-grid-react';

let gridApi;
let columnApi;

const gridReady = (params) => {
  window.grid = params;
  gridApi = params.api;
  columnApi = params.columnApi;
}

const distroCostSetter = (params, props) => {
  const { updateDistroCost } = props;
  let { newValue, oldValue } = params;
  const { id } = params.data;

  let isValueChanged = false;
  if (newValue) {
    newValue = parseFloat(newValue);
    oldValue = parseFloat(oldValue);
    if (newValue > 0 && newValue !== oldValue) {
      params.data.distro_cost = newValue;
      isValueChanged = true;

      updateDistroCost({
        id,
        distroCost: newValue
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
      field: 'vendoritem.seller_sku.item_name',
      width: 550,
      cellRenderer: ({ value, data }) => {
        const { vendoritem } = data;
        const { vendorasin } = vendoritem;
        if (value) {
          return value;
        } else if (vendorasin && vendorasin.name) {
          return vendorasin.name;
        } else if (vendoritem && vendoritem.vendortitle) {
          return vendoritem.vendortitle;
        } else {
          return 'N/A';
        }
      }
    },
    {
      headerName: 'Seller SKU',
      field: 'vendoritem.seller_sku.sku',
      width: 200,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'ASIN',
      field: 'vendoritem.vendorasin.asin',
      width: 130,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    // {
    //   headerName: 'Distro Cost',
    //   field: 'distro_cost',
    //   width: 160,
    //   editable: true,
    //   filter: false,
    //   cellRendererFramework: (params) => {
    //     let { value } = params;
    //     if (value && value >= 0) {
    //       value = parseFloat(value)
    //     }
    //     return (
    //       <div>
    //         <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px', marginRight: 10 }} />
    //         {(value && value >= 0) ? `$${value}` : 'N/A'}
    //       </div>
    //     );
    //   },
    //   valueSetter: (params) => distroCostSetter(params, props)
    // }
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
        style={{
          marginTop: '55px',
        }}
        bodyStyle={{ height: 'calc(100% - 55px)' }}
        title={
          <div>
            Pending POs for <b>{drawerTitle}</b>
          </div>
        }
        width='70%'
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