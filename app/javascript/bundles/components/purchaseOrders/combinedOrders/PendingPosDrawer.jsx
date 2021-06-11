import React, { useEffect, useState } from 'react';
import { Drawer, Spin, Button, Tooltip, Icon } from 'antd';
import { AgGridReact } from 'ag-grid-react';



let nodeToBeUpdated;
let gridApi;
let columnApi;

const getColumnDefinitions = (props) => {


  const setVendorSku = (params) => {
    const { updateVendorSkuDistroCost } = props;
    let isValueChanged = false;

    const { newValue, oldValue, data, node } = params;
    const { id } = data || {};
    if (newValue && newValue !== oldValue) {
      nodeToBeUpdated = node;
      const updateObj = {
        vendorsku: newValue
      }

      data.vendorsku = newValue;
      isValueChanged = true;
      updateVendorSkuDistroCost(id, updateObj).then(({ pending_po }) => {
        if (pending_po) {
          nodeToBeUpdated.data = pending_po;
          gridApi.redrawRows({
            rowNodes: [nodeToBeUpdated]
          });
        }
      })
      return isValueChanged;

    }
    return isValueChanged;
  }


  return [
    {
      headerName: 'Description',
      field: 'vendoritem.seller_sku.item_name',
      width: 220,
      cellRenderer: ({ value, data }) => {
        const { vendoritem } = data || {};
        const { vendorasin } = vendoritem || {};
        const { small_image } = vendorasin || {};
        return (
          `<img style='margin-right:10px' width='30px' height='30px' src='${small_image ? small_image : '/assets/no-image.png'}' />${value || 'N/A'}`
        )
      }
    },
    {
      headerName: 'Vendor Sku',
      field: 'vendoritem.vendorsku',
      width: 130,
      editable: true,
      valueSetter: (params) => setVendorSku(params),
      cellRendererFramework: ({ value, data }) => {
        const { vendorsku } = data || {};
        return <div>
          {vendorsku || value || 'N/A'}
          <Icon type="edit" style={{ float: "right", fontSize: "16px", marginTop: "5px" }} />
        </div>
        // return vendorsku || value || 'N/A';
      }
    },
    {
      headerName: 'Asin',
      field: 'vendoritem.vendorasin.asin',
      width: 100,
      cellRendererFramework: ({ value, data }) => {
        const { vendoritem } = data || {};
        const { asin } = vendoritem || {};
        const finalAsin = value ? value : asin;
        return (
          <a href={`https://www.amazon.com/dp/${finalAsin}`} target={'_blank'}>{finalAsin}</a>
        )
      }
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
          cellRenderer: ({ value }) => value ? value : '0'
        },
        {
          headerName: 'Available in Storage',
          field: 'available_quantity',
          width: 165,
          cellRenderer: ({ value }) => value ? value : '0'
        }
      ]
    },

  ]
}

const PendingPoDrawer = (props) => {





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
    addPendingPosToWorkOrder,
    closePendingPosDrawer
  ) => {
    addPendingPosToWorkOrder(pending_po_index_id).then(() => {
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
      <Spin tip='Loading...' spinning={props.addingAddToWorkOrder || props.fetchingPendingPosDrawerData} style={{ paddingTop: '2rem' }}>
        <div className='ag-theme-balham' style={{ height: 'calc(100vh - 160px)' }}>
          <AgGridReact
            reactNext={true}
            onGridReady={gridReady}
            rowSelection='multiple'
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={columnDefinitions}
            rowData={props.pendingPOS}
            rowHeight={30}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
            defaultColDef={defaultColDef}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem', marginRight: '6rem' }}>
          <Tooltip title={props.disableAddToWorkOrderButton ? "None of the items available in storage against this PO." : ""}>
            <Button
              type="primary"
              disabled={props.disableAddToWorkOrderButton}
              onClick={
                () => addItemsToWorkOrder(
                  props.pendingPOS[0].pending_po_index_id,
                  props.addPendingPosToWorkOrder,
                  props.closePendingPosDrawer
                )
              }
            >
              Add to Work Order
            </Button>

          </Tooltip>
        </div>
      </Spin>
    </Drawer>
  )
}


export default PendingPoDrawer