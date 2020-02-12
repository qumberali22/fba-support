import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, DatePicker, Drawer, Modal, Typography, Switch, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button, notification, Tag } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const { confirm } = Modal;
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
  }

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

  columnDefinitions = [
    {
      headerName: '',
      field: '',
      menuTabs: [],
      pinned: true,
      width: 40,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      sortable: false,
      cellRenderer: ({data, node}) => {
        const { selectedItems } = this.props;
        const { item } = selectedItems.find(({item}) => item.id === data.id) || {};
        if (item && item.id){
          node.setSelected(true, false, true);
        }
      }
    },
    {
      headerName: 'Name',
      field: 'item_name',
      width: 290,
      cellRenderer: ({ data }) => {
        const { small_image, item_name } = data || {};
        return `<img style='margin-right:10px' width='30px' height='30px' src='${(small_image && small_image.length) ? small_image : '/assets/no-image.png'}' />${(item_name && item_name.length) ? item_name : 'N/A'}`;
      }
    }, {
      headerName: 'SKU',
      field: 'sku',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'ASIN',
      field: 'asin',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'FNSKU',
      field: 'fnsku',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Status',
      field: 'status',
      width: 100,
      cellRendererFramework: ({ value }) => value ? <Tag color={value === 'Inactive' ? 'red' : 'blue' }>{value}</Tag> : 'N/A'
    },{
      headerName: 'Price',
      field: 'price',
      width: 100,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Cost',
      field: 'cost',
      width: 100,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Included in Profit Calculation',
      field: 'skip_from_calculation',
      width: 210,
      cellRendererFramework: ({ value }) => {
        if (value === true){
          return <Tag color='blue'>YES</Tag>
        } else if (value === false) {
          return <Tag color='red'>NO</Tag>
        } else if (!value){
          return 'N/A';
        }
      }
    },{
      headerName: 'Created At',
      field: 'created_at',
      width: 170,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Updated At',
      field: 'updated_at',
      width: 170,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getSkus, selectedUser } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getSkus(selectedUser);
  }

  onPageChange = (pageNumber) => {
    const { getSkus,setPageNumber, selectedUser } = this.props;
    setPageNumber(pageNumber);
    getSkus(selectedUser);
  }

  onSortChange = (params) => {
    const { setSortOptions, getSkus, selectedUser } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getSkus(selectedUser);
  }

  refreshGrid = () => {
    const { getSkus, selectedUser } = this.props;
    getSkus(selectedUser);
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  render() {
    const { pagination, total_records, skus, fetching, users, selectedUser, fetchingUsers, selectedItems }  = this.props;;
    return (
      <div id='mainDivForProfitCalculationManagerInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Invoices'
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
              rowData={skus}
              rowHeight={30}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              onPaginationChanged={this.handlePaginationChange}
              onSelectionChanged={this.handleSelectionChange}
              defaultColDef={this.defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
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



