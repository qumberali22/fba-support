import React, { Component } from 'react'
import { Drawer, Spin, Tooltip, Button, Icon, Popconfirm } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';

export default class AddToShipmentModal extends Component {
  columnDefinitions = [
    {
      headerName: 'Total Units Buy',
      field: 'totalUnitBuy',
      width: 100
    },
    {
      headerName: 'Item NO',
      field: 'vendorItemId',
      width: 100
    },
    {
      headerName: 'Product Name',
      field: 'title',
      width: 150
    },
    {
      headerName: 'Unit Cost',
      field: 'cost',
      width: 100
    },
    {
      headerName: 'SubTotal',
      field: 'subTotal',
      width: 100
    },
    {
      headerName: 'Case UPC',
      field: 'caseUpc',
      width: 100
    },
    {
      headerName: 'Total Case Buy',
      field: 'totalCaseBuy',
      width: 130
    },
    {
      headerName: 'Item UPC',
      field: 'upc',
      width: 100
    },
    {
      headerName: 'Actions',
      pinned: 'right',
      width: 90,
      cellRendererFramework: ({ data }) => {
        const { id } = data || {};
        return (
          <div>
            <Popconfirm
              placement="left"
              title="Do you want to remove this item from Shipment?"
              okText='Remove'
              onConfirm={() => this.handleRemoveItem({ id })}
              okButtonProps={{
                type: 'danger',
                style: {
                  backgroundColor: '#f5222d',
                  color: '#fff'
                }
              }}
            >
              <Tooltip title='Remove'>
                <Button
                  type='danger'
                  style={{
                    width: 35,
                    marginRight: 5
                  }}
                  size='small'>
                  <Icon type='delete' />
                </Button>
              </Tooltip>
            </Popconfirm>
          </div>
        );
      }
    }
  ];

  handleRemoveItem = ({ id }) => {
    const { removeItemFromShiment, getShipmentItems, selectedShipmentId } = this.props;

    removeItemFromShiment({ id })
      .then(() =>
        getShipmentItems({ id: selectedShipmentId }));
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  render() {
    const { fetching, isPendingItemsDrawerOpen, pendingPoItem, onClose } = this.props;
    const { pending_pos } = pendingPoItem || {};

    let tableData = pending_pos && pending_pos.map(({order_quantity, case_quantity, vendoritem_id, vendoritem, cost, id}) => {
      const { vendortitle, upc } = vendoritem || {};
      return {
        key: id,
        cost: this.formatAmount(cost),
        vendorItemId: vendoritem_id,
        totalUnitBuy: order_quantity,
        title: vendortitle || 'N/A',
        caseUpc: 'N/A',
        subTotal: this.formatAmount(Number(cost) * Number(order_quantity)),
        totalCaseBuy: (order_quantity / (case_quantity || 1)),
        upc: upc || 'N/A'
      };
    });
    return (
      <Drawer
        width={850}
        title='Pending PO Items'
        visible={isPendingItemsDrawerOpen}
        onClose={onClose}
        style={{
          marginTop: '55px',
        }}
      > 
        <div>
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: 'calc(100vh - 158px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                rowData={tableData}
                rowHeight={30}
                getRowNodeId={({ id }) => id}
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
    );
  }
}
