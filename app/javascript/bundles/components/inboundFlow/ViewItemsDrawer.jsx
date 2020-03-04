import React, { Component } from 'react'
import { Drawer, Spin, Tooltip, Button, Icon, Popconfirm } from 'antd';
import { AgGridReact } from 'ag-grid-react';

export default class AddToShipmentModal extends Component {
  columnDefinitions = [
    {
      headerName: 'Seller SKU',
      field: 'seller_sku',
      width: 130,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'FNSKU',
      field: 'fnsku',
      width: 130,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 130,
      sortable: true,
      cellRendererFramework: ({ value }) =>
        value
          ? <a href={`https://www.amazon.com/gp/product/${value}`} target="_blank">{value}</a>
          : <div>N/A</div>
    }, {
      headerName: 'Quantity Shipped',
      field: 'quantity_shipped',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Date Expiry',
      field: 'expired_date',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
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

  render() {
    const { fetching, isShipmentDrawerOpen, inboundShipmentItems = [], closeShipmentDrawer } = this.props;
    return (
      <Drawer
        width={850}
        title='Shipment Items'
        visible={isShipmentDrawerOpen}
        onClose={closeShipmentDrawer}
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
                rowData={inboundShipmentItems}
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
