import React, { Component } from 'react'
import { Modal, Spin, Drawer, Button, Icon, Tooltip, Layout, Menu, Dropdown } from 'antd';
import { AgGridReact } from 'ag-grid-react';

// const ButtonGroup = Button.Group;
const { Sider } = Layout;

export default class AddToShipmentModal extends Component {


  state = {
    // boxes: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    boxes: [1, 2, 3, 4, 5,]
  }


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
      headerName: 'Bundles Shipped',
      field: 'quantity_shipped',
      width: 150,
      sortable: true
    }, {
      headerName: 'Date Expiry',
      field: 'expired_date',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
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

  itemChangeHandler = ({ item, key, keyPath, selectedKeys }) => {
    console.log({ item, key, keyPath, selectedKeys })
  }

  render() {
    const { isShipmentItemModalOpen, onClose, shipmentItems, } = this.props;
    const { fetching, inboundShipmentItems } = shipmentItems || {};
    const { boxes } = this.state || {};


    let boxMenu = (
      <Menu>
        {
          boxes?.map((boxContent, index) => {
            return (
              <Menu.Item key={index}>
                BOX {boxContent}
              </Menu.Item>
            )
          })
        }
      </Menu>
    )

    return (

      <Drawer
        placement="right"
        width='80%'
        visible={isShipmentItemModalOpen}
        closable={false}
        destroyOnClose={true}
        title='Shipment Items'
        onClose={onClose}
        style={{
          marginTop: '45px',
        }}

      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-2rem' }}>
          <Dropdown trigger={['click']} overlay={boxMenu}>
            <Button
              type="primary"
              size="default"
            >
              Add To Box
              <Icon type="down" />
            </Button>
          </Dropdown>
        </div>
        <div style={{ marginTop: '0.5rem' }}>
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: 'calc(100vh - 65vh)' }}>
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


        <div style={{ marginTop: '1rem' }}>
          <div
            style={{ display: 'flex', justifyContent: 'flex-end' }}
          >
            <Button
              size="small"
              type="primary"
              style={{ marginRight: '0.5rem' }}
            >
              <Icon type="plus" style={{ paddingLeft: '0.2rem' }} />
              New Box
            </Button>
            <Tooltip title="Delete Selected Box">
              <Button
                icon="delete"
                type="danger"
                size="small"
              />
            </Tooltip>
          </div>
          <div style={{ display: 'flex', marginTop: '1rem', }}>
            <div>
              <Sider>
                <Menu
                  mode="inline"
                  defaultSelectedKeys={`${boxes[0]}`}
                  onSelect={this.itemChangeHandler}
                  style={{ overflow: 'scroll', height: 'calc(100vh - 57vh)' }}
                >
                  {
                    boxes.map((boxContent, index) => {
                      return (
                        <Menu.Item key={boxContent}>
                          BOX {boxContent}
                        </Menu.Item>
                      )
                    })
                  }
                </Menu>
              </Sider>
            </div>
            <div style={{ marginLeft: '0.4rem' }}>
              <Spin tip='Loading...' spinning={fetching}>
                <div className='ag-theme-balham' style={{ height: 'calc(100vh - 59vh)', width: 'calc(77vw - 210px)' }}>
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
          </div>
        </div>
      </Drawer>
    );
  }
}
