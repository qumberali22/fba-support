import React, { Component } from 'react';
import { PageHeader, Spin, Row, Col, Pagination, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react'


class InventoryGrid extends Component {

  componentDidMount() {
    const { something } = this.props || {};
    // something();
  }
  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }
  defaultColDef = {
    resizable: true
  }
  columnDefinitions = [
    {
      headerName: 'Id',
      field: 'id',
      width: 120,
      cellRenderer: () => 'N/A'
    },
    {
      headerName: 'Title',
      field: 'title',
      width: 120,
      cellRenderer: () => 'N/A'
    },
    {
      headerName: 'Price',
      field: 'price',
      width: 120,
      cellRenderer: () => 'N/A'
    },
    {
      headerName: 'Item Identifier',
      field: 'item_identifier',
      width: 150,
      cellRenderer: () => 'N/A'
    },
    {
      headerName: 'UPC',
      field: 'upc',
      width: 120,
      cellRenderer: () => 'N/A'
    },
    {
      headerName: 'MPN',
      field: 'mpn',
      width: 120,
      cellRenderer: () => 'N/A'
    },
    {
      headerName: 'Weight',
      field: 'weight',
      width: 120,
      cellRenderer: () => 'N/A'
    },
    {
      headerName: 'Weight Unit',
      field: 'weight_unit',
      width: 120,
      cellRenderer: () => 'N/A'
    },
    {
      headerName: 'Main Category',
      field: 'main_category',
      width: 120,
      cellRenderer: () => 'N/A'
    },
    {
      headerName: 'Sub Category',
      field: 'sub_category',
      width: 120,
      cellRenderer: () => 'N/A'
    },
    {
      headerName: 'Category Tree',
      field: 'category_tree',
      width: 120,
      cellRenderer: () => 'N/A'
    }
  ];

  refreshGrid = () => {
    console.log('the refresh button is clicked')
  }
  onPageSizeChange = (current, per_page) => {
    const { setPerPage } = this.props || {};
    setPerPage(per_page);
  }
  onPageChange = (pageNumber) => {
    const { setPageNumber } = this.props || {};
    setPageNumber(pageNumber)
  }

  render() {
    const { fetching, pagination } = this.props || {};
    const { total, page_num, per_page } = pagination || {};
    return <>
      <div id='inventory-grid' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '56px' }}
          title="Lister Inventory"
        />
        <div style={{ height: 'calc(100% - 50px - 30px)' }}>
          <Spin tip="Loading ..." spinning={fetching} size="large">
            <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={false}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={[]}
                rowHeight={30}
                enableCellTextSelection={true}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
              />
            </div>
          </Spin>

          <div style={{ marginTop: '3px', marginBottom: '3px', height: '23px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  style={{ float: 'right' }}
                  current={page_num}
                  defaultPageSize={per_page ? per_page : 25}
                  pageSizeOptions={['25', '50', '100']}
                  showSizeChanger
                  onShowSizeChange={this.onPageSizeChange}
                  showQuickJumper
                  total={total}
                  onChange={this.onPageChange}
                  showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
                />
              </Col>
              <Col span={1}>
                <div>
                  <Button onClick={this.refreshGrid} key='2' type='primary' icon='reload'></Button>
                </div>
              </Col>
            </Row>
          </div>
        </div>
      </div>
    </>
  }
}

export default InventoryGrid;