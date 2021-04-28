import React, { useState } from 'react';
import { Drawer, Spin, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react'



const getColumnDefinitions = () => {
  return [
    {
      headerName: 'Description',
      field: 'vendoritem.seller_sku.item_name',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Vendor Sku',
      field: 'vendoritem.vendorsku',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'UPC',
      field: 'upc',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Vendor',
      field: 'vendor',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Order',
          field: 'order_quantity',
          width: 120,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Available',
          field: 'available_quantity',
          width: 120,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        }
      ]
    },

  ]
}

const PendingPoDrawer = (props) => {

  let gridApi;
  let columnApi;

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

  const addItemsToWorkOrder = (
    pending_po_index_id,
    pending_pos,
    addPendingPosToWorkOrder,
    closePendingPosDrawer
  ) => {

    const dataToSubmit = pending_pos.map((item) => {
      let itemObj = {
        id: item.id,
        quantity_in_storage: item.available_quantity
      }
      return itemObj;
    });
    addPendingPosToWorkOrder(pending_po_index_id, dataToSubmit).then(() => {
      closePendingPosDrawer();
    })
  }


  return (
    <Drawer
      closable={true}
      style={{
        marginTop: '55px',
      }}
      width='70%'
      placement="right"
      bodyStyle={{ height: 'calc(100% - 55px)' }}
      onClose={props.closePendingPosDrawer}
      visible={props.visible}
      destroyOnClose={true}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h4>Pending POs </h4>
      </div>
      <Spin tip='Loading...' spinning={props.fetchingPendingPosDrawerData} style={{ paddingTop: '2rem' }}>
        <div className='ag-theme-balham' style={{ height: 'calc(100vh - 160px)' }}>
          <AgGridReact
            reactNext={true}
            onGridReady={gridReady}
            rowSelection='multiple'
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={columnDefinitions}
            rowData={props.pendingPOS.pending_pos}
            rowHeight={30}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
            defaultColDef={defaultColDef}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem', marginRight: '6rem' }}>
          <Button
            type="primary"
            onClick={
              () => addItemsToWorkOrder(
                props.pendingPOS.pending_po_index_id,
                props.pendingPOS.pending_pos,
                props.addPendingPosToWorkOrder,
                props.closePendingPosDrawer
              )
            }
          >
            Add to Work Order
          </Button>
        </div>
      </Spin>
    </Drawer>
  )
}


export default PendingPoDrawer