import React, { Component } from 'react'
import { Drawer, Spin, Tooltip, Button, Icon, Popconfirm } from 'antd';
import { AgGridReact } from 'ag-grid-react';

export default class AddToShipmentModal extends Component {
  columnDefinitions = [
    {
      headerName: 'Title',
      field: 'title',
      width: 250,
      pinned: 'left',
      cellRenderer: ({ data, value }) => {
        const { small_image } = data;
        return `<img style='margin-right:10px' width='30px' height='30px' src='${small_image ? small_image : '/assets/no-image.png'}' />${value || 'N/A'}`;
      }
    }, {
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
      headerName: 'Bundles Shipped',
      field: 'quantity_shipped',
      width: 150,
      sortable: true
    }, {
      headerName: 'Actions',
      pinned: 'right',
      width: 90,
      cellRendererFramework: ({ data }) => {
        const { id } = data || {};
        const { selectedRow } = this.props
        const { disabled_for_user } = selectedRow || {};

        return (
          <div>
            <Popconfirm
              disabled={disabled_for_user}
              placement="left"
              title={disabled_for_user ? 'You can only modify shipments created at your warehouse.' : 'Do you want to remove this item from Shipment?'}
              okText='Remove'
              onConfirm={() => this.handleRemoveItem({ id })}
              okButtonProps={{
                type: 'danger',
                style: {
                  backgroundColor: '#f5222d',
                  color: '#fff'
                }
              }}>
              <Tooltip title={disabled_for_user ? 'You can only modify shipments created at your warehouse.' : 'Remove'}>
                <Button
                  disabled={disabled_for_user}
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
    const { removeItemFromShiment, getShipmentItems, getStagingInventory, selectedShipmentId } = this.props;

    removeItemFromShiment({ id })
      .then(() => {
        getShipmentItems({ id: selectedShipmentId })
        getStagingInventory();
      });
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
    const { fetching, isShipmentDrawerOpen, inboundShipmentItems = [], closeShipmentDrawer, selectedRow } = this.props;
    const { user } = selectedRow || {};
    const { full_name } = user || {};
    return (
      <Drawer
        width={'70%'}
        title={
          <div>
            <span>Shipment Items</span>
            <span style={{
              fontSize: '13px',
              color: 'gray',
              marginLeft: '7px',
              fontWeight: 'normal'
            }}>
              <Icon type='user' /> {full_name}
            </span>
          </div>
        }
        visible={isShipmentDrawerOpen}
        onClose={closeShipmentDrawer}
        style={{
          marginTop: '55px',
        }}
        destroyOnClose={true}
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
                enableCellTextSelection={true}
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
