import React, { Component } from 'react';
import { Drawer, Spin, Row, Col, Pagination, Button } from 'antd'
import { AgGridReact } from 'ag-grid-react';

class AddToInternalStorageGrid extends Component {

  columnDefinitions = [
    {
      headerName: 'Asin',
      field: '',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Description',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    // {
    //   headerName: 'Item Id',
    //   field: '',
    //   width: 100,
    //   cellRenderer: ({ value }) => value ? value : 'N/A'
    // },
    {
      headerName: 'Item Status',
      field: '',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Sellable Quantity',
      field: '',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Location',
      field: '',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
  ]

  defaultColDef = {
    resizable: true,
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }



  render() {

    const { addToWorkModalOpen, closeAddToInternalStorageDrawer, pagination, total } = this.props || {};

    return (
      <div id="mainDivForAddToInternalStorageGrid-base">
        <Drawer
          title="Add To Work Order Drawer"
          closable={true}
          style={{
            marginTop: '55px',
          }}
          width='70%'
          placement="right"
          bodyStyle={{ height: 'calc(100% - 55px)' }}
          onClose={closeAddToInternalStorageDrawer}
          visible={addToWorkModalOpen}
          destroyOnClose={true}
        >
          <Spin tip='Loading...' spinning={false}>
            <div className='ag-theme-balham' style={{ height: 'calc(100vh - 187px)' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                // rowData={creditSummaryData}
                rowData={[]}
                rowHeight={30}
                // getRowNodeId={({ po_code }) => po_code}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                defaultColDef={this.defaultColDef}
              />
            </div>
            <div style={{ marginTop: '15px', textAlign: 'center' }}>
              <Row gutter={24}>
                <Col span={22}>
                  <Pagination
                    style={{ float: 'right' }}
                    current={pagination.page || 1}
                    defaultPageSize={pagination.per_page ? pagination.per_page : 25}
                    pageSizeOptions={['25', '50', '100']}
                    showSizeChanger
                    // onShowSizeChange={this.onPageSizeChange}
                    showQuickJumper
                    total={total || 20}
                    // onChange={this.onPageChange}
                    showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
                  />
                </Col>
                <Col span={1}>
                  <div>
                    <Button key='2' type='primary' icon='reload'></Button>
                  </div>
                </Col>
              </Row>
            </div>
          </Spin>
        </Drawer>
      </div>
    )
  }
}


export default AddToInternalStorageGrid;