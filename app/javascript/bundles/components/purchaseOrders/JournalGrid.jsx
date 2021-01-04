import React, { Component } from 'react';
import { Col, Icon, Input, PageHeader, Pagination, Row, Spin, Tooltip, Select } from 'antd';
import { AgGridReact } from 'ag-grid-react';

class JournalGrid extends Component {
  componentDidMount() {
    const { getJournals } = this.props;
    getJournals();
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  columnDefs = [
    {
      headerName: 'Order ID',
      // field: ''
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'UserName',
      // field: ''
      width: 150,
      cellRendererFramework: ({ value }) => {
        if (value) {
          return <div>{value}</div>
        }
        return <div>N/A</div>
      }
    },
    {
      headerName: 'PO #',
      // field: ''
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Total',
      // field: ''
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'By Card',
      // field: ''
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Credit Used',
      // field: ''
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Invoice Amount',
      // field: ''
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Credit',
      // field: ''
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Credit Issued',
      // field: ''
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }
  ]

  onKeywordFilterChange = _.debounce(({ target: { value } }) => {
    console.log('this is the value witten for keyword: ', value);
    const { searchByKeyword } = this.props;
    searchByKeyword(value);
  }, 500)

  defaultColDef = {
    resizable: true
  }


  render() {
    const { fetchJournals, pagination, total } = this.props;
    console.log('this is the pagination: ', pagination, total);
    return (
      <div id="journals" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title="Journals"
          extra={[
            <Select
              key='1'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='label'
              style={{ width: '200px', marginRight: 10 }}
              placeholder='Search by Users'
            // onChange={this.selectUserFilter}
            >
              {/* {usersList && usersList} */}
            </Select>,
            <Input
              key='2'
              placeholder="Search"
              style={{ marginRight: '5px', width: '200px' }}
              onChange={(e) => {
                e.persist();
                this.onKeywordFilterChange(e);
              }}
              suffix={
                <Tooltip title="Order ID/PO #">
                  <Icon type="question-circle" />
                </Tooltip>
              }
            />
          ]}
        />

        <div style={{ height: 'calc(100% - 74px)' }}>
          <Spin tip="Loading...." spinning={fetchJournals}>
            <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={true}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefs}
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
          <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  style={{ float: 'right' }}
                  current={pagination.page}
                  defaultPageSize={pagination.per_page ? pagination.per_page : 25}
                  pageSizeOptions={['25', '50', '100']}
                  showSizeChanger
                  // onShowSizeChange={this.onPageSizeChange}
                  showQuickJumper
                  total={total}
                  // onChange={this.onPageChange}
                  showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
                />
              </Col>
              {/* <Col span={1}>
                <div>
                  <Button key='2' type='primary' icon='reload' />
                </div>
              </Col> */}
            </Row>
          </div>
        </div>
      </div>
    )
  }
}

export default JournalGrid;
