import React, { Component } from 'react';
import { PageHeader, Spin, Row, Col, Pagination, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react'

class ReferalUsersGrid extends Component {

  componentDidMount() {
    const { getReferals } = this.props;
    getReferals()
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
      headerName: 'Email',
      field: 'email',
      width: 150,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Name',
      field: 'full_name',
      width: 150,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Status',
      field: 'active',
      width: 120,
      cellRenderer: ({ value }) => value == true ? true : false
    },
    {
      headerName: 'Sign Up At',
      field: 'created_at',
      cellRenderer: ({ value }) => (value || 'N/A')
    }
  ]

  onPageSizeChange = (current, per_page) => {
    const { setPageNumber, setPageSize, getReferals } = this.props;
    setPageNumber(1);
    setPageSize(per_page);
    getReferals();
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber, getReferals } = this.props;
    setPageNumber(pageNumber);
    getReferals();
  }

  refreshGrid = () => {
    const { getReferals } = this.props;
    getReferals()
  }


  render() {
    const { pagination, total, users, loading } = this.props;
    return (
      <div id="referal-users" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          title="Referal Users"
          style={{ height: '54px' }}
        />

        <div style={{ height: 'calc(100% - 54px - 32px)' }}>
          <Spin tip="Loading ..." spinning={loading}>
            <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={true}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={users}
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
          <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  style={{ float: 'right' }}
                  current={pagination.page_num}
                  defaultPageSize={pagination.per_page ? pagination.per_page : 25}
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
    )
  }
}

export default ReferalUsersGrid;


