import React, { Component } from 'react';
import { Col, Icon, Input, PageHeader, Pagination, Row, Spin, Tooltip, Select, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';

const { Option } = Select;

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

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  columnDefs = [
    {
      headerName: 'Order ID',
      field: 'order_id',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'UserName',
      field: 'username',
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
      field: 'po_code',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Total Charged',
      field: 'charged_amount',
      width: 150,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Invoice Amount',
      field: 'warehouse_received_cost_in_units',
      width: 150,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Credit',
      field: 'credit',
      width: 150,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }
  ]

  onKeywordFilterChange = _.debounce(({ target: { value } }) => {
    const { searchByKeyword, getJournals, setPage } = this.props;
    searchByKeyword(value);
    setPage(1);
    getJournals();

  }, 500)

  defaultColDef = {
    resizable: true
  }

  selectUserFilter = (params) => {
    const { } = this.props
    console.log('these are the params when changed: ', params);
  }

  refreshGrid = () => {
    const { getJournals } = this.props;
    getJournals();
  }

  onPageSizeChange = (current, per_page) => {
    const { setPerPage, getJournals } = this.props
    setPerPage(per_page);
    getJournals()
  }

  onPageChange = (pageNumber) => {
    const { setPage, getJournals } = this.props;
    setPage(pageNumber);
    getJournals()

  }


  render() {
    const { fetchJournals, pagination, total_records, pending_po_indices } = this.props || {};
    console.log('this is the pagination: ', pagination, total_records);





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
              onChange={this.selectUserFilter}
            >
              {
                pending_po_indices && pending_po_indices.map((s, i) => {
                  // console.log('index is this : ', i);
                  return <Option key={i} value={i}>
                    <div>
                      <div>
                        {s.username}
                      </div>
                      {s.email}
                    </div>
                  </Option>
                })
              }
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
          <div style={{ height: '100%' }}>
            <Spin tip="Loading...." spinning={fetchJournals}>
              <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  deltaRowDataMode={false}
                  animateRows={true}
                  defaultColDef={this.defaultColDef}
                  columnDefs={this.columnDefs}
                  rowData={pending_po_indices || []}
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
          </div>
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
                  total={total_records}
                  onChange={this.onPageChange}
                  showTotal={(total_records, range) => `${range[0]}-${range[1]} of ${total_records} items`}
                />
              </Col>
              <Col span={1}>
                <Button key='2' onClick={this.refreshGrid} type='primary' icon='reload' ></Button>
              </Col>
            </Row>
          </div>
        </div>
      </div>
    )
  }
}

export default JournalGrid;
