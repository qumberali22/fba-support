import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Divider, Modal, Layout, Menu, Icon, Typography, Pagination, PageHeader, Input, Row, Col, Tag, Select, Button, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const { Option } = Select;

const sideBar = {
  toolPanels: [{
    id: 'columns',
    labelDefault: 'Columns',
    labelKey: 'columns',
    iconKey: 'columns',
    toolPanel: 'agColumnsToolPanel',
    toolPanelParams: {
      suppressPivots: true,
      suppressPivotMode: true,
      suppressValues: true
    }
  }, {
    id: 'filters',
    labelDefault: 'Filters',
    labelKey: 'filters',
    iconKey: 'filter',
    toolPanel: 'agFiltersToolPanel'
  }],
  defaultToolPanel: false
};

let nodeToBeUpdated;

class Grid extends React.Component {
  componentDidMount() {
    const { getUsers } = this.props;
    getUsers();
  }

  state = {
    affiliateEmail: '',
    affiliateFirstName: '',
    affiliateLastName: '',
    affiliateText: 'Show Affiliates',
    collapsed: false,
    isModalForAffiliatesOpen: false,
    selectedUserIdList: []
  };

  onCollapse = collapsed => {
    this.setState({ collapsed });
  };

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  formatPercent = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `${value}%`;
    }
    return value;
  }

  downloadCSVFile = (userId) => {
    const { getAffiliateCSVFile } = this.props;
    getAffiliateCSVFile(userId);
  }

  columnDefinitions = [
    {
      headerName: 'Email',
      field: 'email',
      width: 170,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Name',
      field: 'full_name',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value.trim()) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Role',
      field: 'role.name',
      width: 100,
      cellRendererFramework: ({ value }) => {
        if (value){
          return (
            <div>
              <Tag color={value === 'Manager' ? 'red' : (value === 'Buyer' ? 'blue' : 'green')}>{value}</Tag>
            </div>
          );
        }
        return <div>N/A</div>;
      }
    }, {
      headerName: 'Status',
      field: 'active',
      width: 90,
      cellRenderer: ({ value }) => {
        if (value) {
          return 'Active';
        }
        return 'Inactive';
      }
    }, {
      headerName: 'Sign Up At',
      field: 'created_at',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value) {
          return moment(value).format('YYYY-MM-DD hh:mm:ss');
        }
        return 'N/A';
      }
    }, {
      headerName: 'Last Login At',
      field: 'last_sign_in_at',
      width: 200,
      cellRenderer: ({ value }) => {
        if (value) {
          return moment(value).format('YYYY-MM-DD hh:mm:ss');
        }
        return 'N/A';
      }
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getUsers } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getUsers();
  }

  onPageChange = (pageNumber) => {
    const { getUsers, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getUsers();
  }

  onSortChange = (params) => {
    const { setSortOptions, getUsers } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getUsers();
  }

  refreshGrid = () => {
    const { getUsers } = this.props;
    getUsers();
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, getUsers, setPageNumber } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getUsers();
  }, 500)

  handleRoleFilter = (value) => {
    const { getUsers, setRoleFilter } = this.props;
    setRoleFilter(value);
    getUsers();
  }

  render() {
    const { affiliate } = this.props;
    const { users, pagination, total_records, fetching, roles } = affiliate;

    return (
      <div id='mainDivForAffiliate' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
            style={{ height: '54px' }}
            title='Affiliate / Users'
            extra={[
              <Select
                key='1'
                allowClear
                style={{ width: '130px', marginRight: 10 }}
                placeholder='Search Role'
                onChange={this.handleRoleFilter}>
                  {
                    roles.map(({ id, name }) => {
                      return (<Option key={id} value={id}>{name}</Option>)
                    })
                  }
              </Select>,
              <Input key='2' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder='Search by name/email' style={{ width: 200 }} />
            ]}
          />
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                rowData={users}
                rowHeight={30}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                sideBar={sideBar}
                onSelectionChanged={this.selectUsersRow}
                defaultColDef={this.defaultColDef}
                onSortChanged={this.onSortChange}
                onFilterChanged={this.onFilterChange}
                getRowClass={this.rowClassRules}
              />
            </div>
          </Spin>
          <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  style={{ float: 'right' }}
                  current={pagination.pageNumber}
                  defaultPageSize={pagination.pageSize}
                  pageSizeOptions={['25', '50', '100']}
                  showSizeChanger
                  onShowSizeChange={this.onPageSizeChange}
                  showQuickJumper
                  total={total_records}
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
    );
  }
}

export default Grid;



