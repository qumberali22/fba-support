import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Tag, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button } from 'antd';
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

class Grid extends React.Component {
  componentDidMount() {
    const { getCombinedOrders, getUsers } = this.props;
    getCombinedOrders();
    getUsers();
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  columnDefinitions = [
    {
      headerName: '',
      field: '',
      menuTabs: [],
      pinned: true,
      width: 40,
      checkboxSelection: true,
      sortable: false,
      headerCheckboxSelection: true
    },
    {
      headerName: 'OrderID',
      field: 'order_id',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'PO Code',
      field: 'po_code',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Customer',
      field: 'name',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Ordered',
          field: 'ordered_quantity',
          sortable: true,
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Received',
          field: 'received_quantity',
          sortable: true,
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        }, {
          headerName: 'Shipped Packs',
          field: 'shipped_to_amz_in_units',
          width: 130,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        }
      ]
    }, {
      headerName: 'Cost',
      children: [
        {
          headerName: 'Unit',
          field: 'shipped_to_amz_cost_in_units',
          sortable: true,
          width: 100,
          comparator: function (number1, number2) { 
            if (number1 === null && number2 === null) {
                return 0;
            }
            if (number1 === null) {
              return -1;
            }
            if (number2 === null) {
                return 1;
            }
            return number1 - number2;
          },
          cellRendererFramework: (params) => {
            let { value } = params;

            value = this.formatAmount(value);

            return (
              <div>
                {value}
              </div>
            );
          }
        },
        {
          headerName: 'Order',
          field: 'order_cost',
          sortable: true,
          width: 100,
          comparator: function (number1, number2) { 
            if (number1 === null && number2 === null) {
                return 0;
            }
            if (number1 === null) {
              return -1;
            }
            if (number2 === null) {
                return 1;
            }
            return number1 - number2;
          },
          cellRenderer: ({ value }) => {
            return this.formatAmount(value);
          }
        },
        {
          headerName: 'Confirmed',
          field: 'amz_received_cost_in_units',
          sortable: true,
          width: 120,
          comparator: function (number1, number2) { 
            if (number1 === null && number2 === null) {
                return 0;
            }
            if (number1 === null) {
              return -1;
            }
            if (number2 === null) {
                return 1;
            }
            return number1 - number2;
          },
          cellRenderer: ({ value }) => {
            return this.formatAmount(value);
          }
        }
      ]
    }, {
      headerName: 'Invoice #',
      field: 'pending_po_index.invoice_number',
      width: 130,
      cellRenderer: ({ value }) => (value || 'N/A')
    }, {
      headerName: 'Prep Fee',
      children: [
        {
          headerName: 'Labeling',
          field: 'lebeling_fee',
          width: 90,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Bubble',
          field: 'bubble_fee',
          width: 90,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },

        {
          headerName: 'Polybag',
          field: 'polybag_fee',
          width: 90,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Bundle',
          field: 'bundle_fee',
          width: 90,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Box',
          field: 'box_fee',
          width: 90,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        }]
    }, {
      headerName: 'Remaining',
      field: 'remained',
      sortable: true,
      width: 100,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getCombinedOrders } = this.props;
    setPageNumber(1);
    setPageSize(pageSize);
    getCombinedOrders();
  }

  onPageChange = (pageNumber) => {
    const { getCombinedOrders, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getCombinedOrders();
  }

  onSortChange = (params) => {
    const { setSortOptions, getCombinedOrders } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getCombinedOrders();
  }

  refreshGrid = () => {
    const { getCombinedOrders } = this.props;
    getCombinedOrders();
  }

  defaultColDef = {
    resizable: true,
    sortable: false
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  onKeywordFilterChange = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getCombinedOrders } = this.props;
    const keyword = event.target.value;
    setKeywordFilter(keyword);
    setPageNumber(1);
    getCombinedOrders();
  }, 500)

  getUsersList = (users) => {
    let usersList = [];
    if (users && users.length) {
      usersList = users.map(({ id, full_name }) => {
        if (full_name && full_name !== " "){
          let user_name;
          user_name = full_name.trim();
          return <Option key={id} value={id}>
            {user_name}
          </Option>
        } 
      });
    }
    return usersList;
  };


  selectUserFilter = (userId) => {
    const { setUserNameFilter, setPageNumber, getCombinedOrders } = this.props;
    if(userId){
      setUserNameFilter(Number(userId));
      setPageNumber(1);
      getCombinedOrders();
    }
    else {
      setUserNameFilter(Number(userId));
      setPageNumber(1);
      getCombinedOrders();
    }

  }

  render() {
    const { pagination, total_records, combinedOrders, users, fetching, fetchingUsers } = this.props;
    const usersList = this.getUsersList(users);
    return (
      <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Combined Orders'
          extra={[
            <Select
              key="1"
              loading={fetchingUsers}
              showSearch
              allowClear
              optionFilterProp="children"
              style={{ width: "190px", marginRight: 5 }}
              placeholder="Select User"
              onChange={this.selectUserFilter}
            >
              {usersList}
            </Select>,
            <Input
              key="2"
              onChange={(e) => {
                e.persist();
                this.onKeywordFilterChange(e);
              }}
              placeholder="Search by OrderID"
              style={{ width: 250 }}
            />
          ]}
        />
        <div style={{ height: 'calc(100% - 54px)' }}>
          <div id='mainDivForCombinedOrders' style={{ height: 'calc(100% - 28px)' }}>
            <Spin tip='Loading...' spinning={fetching}>
              <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  rowSelection='multiple'
                  deltaRowDataMode={false}
                  animateRows={true}
                  columnDefs={this.columnDefinitions}
                  rowData={combinedOrders}
                  rowHeight={30}
                  enableCellTextSelection={true}
                  getRowNodeId={({ id }) => id}
                  pagination={false}
                  suppressRowClickSelection={true}
                  suppressPaginationPanel={true}
                  suppressScrollOnNewData={true}
                  onSelectionChanged={this.selectPendingRow}
                  sideBar={sideBar}
                  defaultColDef={this.defaultColDef}
                  onSortChanged={this.onSortChange}
                  onFilterChanged={this.onFilterChange}
                />
              </div>
            </Spin>
          </div>
          <div style={{ marginTop: '5px', marginBottom: '3px', height: '28px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  disabled={fetching}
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
                  <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
                </div>
              </Col>
            </Row>
          </div>
        </div>
      </div>
    );
  }
}

export default Grid;

