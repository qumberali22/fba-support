import React, { Component } from 'react';
import { Button, Icon, Tooltip, Layout, Menu, Spin } from 'antd';
import { AgGridReact } from 'ag-grid-react'

const { Sider } = Layout

class ItemsInBox extends Component {

  state = {
    selectedBox: 1
  }

  columnDefinitions = [
    {
      headerName: 'Seller Sku',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'FNSKU',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'ASIN',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Bundle Shipped',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Date Expiry',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
  ]

  newBoxButtonHandler = () => {
    const { createNewBox, getAllBoxes } = this.props;
    createNewBox().then(() => {
      getAllBoxes();
    })
  }


  itemChangeHandler = ({ item, key, keyPath, selectedKeys }) => {
    console.log({ item, key, keyPath, selectedKeys })
  }

  onGridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  deleteHandler = (id) => {
    console.log('this is the id of the box: ', id)
  }

  render() {


    const { boxes, fetching, fetchingForBoxes } = this.props || {};
    return (
      <div style={{ marginTop: '1rem' }}>
        <Spin tip="Loading" spinning={fetchingForBoxes}>
          <div
            style={{ display: 'flex', justifyContent: 'flex-end' }}
          >
            <Button
              size="small"
              type="primary"
              style={{ marginRight: '0.5rem' }}
              onClick={this.newBoxButtonHandler}
            >
              <Icon type="plus" style={{ paddingLeft: '0.2rem' }} />
              New Box
            </Button>
            {/* <Tooltip title="Delete Selected Box">
              <Button
                icon="delete"
                type="danger"
                size="small"
              />
            </Tooltip> */}
          </div>
          <div style={{ display: 'flex', marginTop: '1rem', }}>
            <div>
              <Sider>
                <Menu
                  mode="inline"
                  defaultSelectedKeys={`${this.state.selectedBox}`}
                  onSelect={this.itemChangeHandler}
                  style={{ overflow: 'scroll', height: 'calc(100vh - 57vh)' }}
                >
                  {

                    boxes.map((boxContent, index) => {
                      return (
                        <Menu.Item key={boxContent?.id}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            BOX {boxContent?.id}
                            <Tooltip title="Delete Selected Box" >
                              <Button
                                type="danger"
                                size="small"
                                style={{ marginTop: '0.5rem' }}
                                onClick={() => this.deleteHandler(boxContent.id)}
                              >
                                <Icon type="delete" style={{ margin: '0' }} />
                              </Button>
                            </Tooltip>
                          </div>

                        </Menu.Item>
                      )
                    })
                  }
                </Menu>
              </Sider>
            </div>
            <div style={{ marginLeft: '0.4rem' }}>
              {/* <Spin tip='Loading...' spinning={fetching}> */}
              <div className='ag-theme-balham' style={{ height: 'calc(100vh - 59vh)', width: 'calc(77vw - 210px)' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.onGridReady}
                  rowSelection='multiple'
                  deltaRowDataMode={false}
                  animateRows={true}
                  columnDefs={this.columnDefinitions}
                  // columnDefs={[]}
                  // rowData={inboundShipmentItems}
                  rowData={[]}
                  rowHeight={30}
                  getRowNodeId={({ id }) => id}
                  pagination={false}
                  suppressRowClickSelection={true}
                  suppressPaginationPanel={true}
                  suppressScrollOnNewData={true}
                  defaultColDef={this.defaultColDef}
                />
              </div>
              {/* </Spin> */}
            </div>
          </div>
        </Spin>
      </div>

    )
  }
}



export default ItemsInBox;
