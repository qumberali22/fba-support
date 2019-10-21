import PropTypes from 'prop-types';
import React from 'react';
import { round, find, isEmpty } from 'lodash';
import moment from 'moment';
import { notification, Spin, Badge, Pagination, Skeleton, Modal, Icon, Typography, PageHeader, InputNumber, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker } from 'antd';
import ReactOnRails from 'react-on-rails';
import axios from 'axios';
import { AgGridReact } from 'ag-grid-react';

const { Option } = Select;
const { MonthPicker, RangePicker, WeekPicker } = DatePicker;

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

  state = {
  }

  columnDefinitions = [
    {
      headerName: 'Invoice',
      field: 'invoice',
      width: 250
    }, {
      headerName: 'Created At',
      field: 'created',
      width: 160,
     }, {
      headerName: 'User',
      field: 'user',
      width: 200
    }, {
      headerName: 'Shipment ID',
      field: 'shipID',
      width: 150
    }, {
      headerName: 'Shipment Name',
      field: 'shipName',
      width: 180
    }, {
      headerName: 'Paid Date',
      field: 'paid',
      width: 180
    }, {
      headerName: 'Product',
      field: 'product',
      width: 100
    }, {
      headerName: 'Cost',
      field: 'cost',
      width: 100
    }, {
      headerName: 'Quantity',
      field: 'qty',
      width: 100
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    // const { startDate, endDate } = this.state;
    // const { setPageNumber, setPageSize, getProducts } = this.props;

    // setPageNumber(1);
    // setPageSize(pageSize);
    // getProducts(startDate, endDate);
  }

  onPageChange = (pageNumber) => {
    // const { startDate, endDate } = this.state;
    // const { setPageNumber, getProducts } = this.props;
    // setPageNumber(pageNumber);
    // getProducts(startDate, endDate);
  }

  onSortChange = (params) => {
    // const { startDate, endDate } = this.state;
    // const { setSortOptions, getProducts } = this.props;
    // const sort = params.api.getSortModel();
    // let sortOptions = {};
    // if (sort.length > 0) {
    //   sort.forEach(({ colId, sort }) => {
    //     sortOptions[colId] = sort
    //   });
    // }

    // setSortOptions(sortOptions);
    // getProducts(startDate,endDate);
  }

  onFilterChange = (params) => {
    // const { startDate, endDate } = this.state;
    // const { setPageNumber, setGridFilters, getProducts } = this.props;
    // let filters = params.api.getFilterModel();
    // filters = Object.keys(filters).map((key) => {
    //   let { values } = filters[key];
    //   if (values.length !== 0) {
    //     return {
    //       field: key,
    //       operator: 'in',
    //       value: values
    //     }
    //   }
    // });
    // filters = filters.filter((filter) => {
    //   return filter && filter.value;
    // });
    // setGridFilters(filters);
    // setPageNumber(1);
    // getProducts(startDate, endDate);
  }

  refreshGrid = () => {
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  setKeywordFilter = (event) => {
    // const { setKeywordFilter, setPageNumber, getProducts } = this.props;
    // const keyword = event.target.value;

    // setKeywordFilter(keyword);
    // setPageNumber(1);
    // getProducts();
  }

  render() {
    const { users, pagination, total_records } = this.props;
    let usersList = [];
    if (users && users.length) {
      usersList = users.map(({id, name}) => {
        return <Option key={id}>{name}</Option>;
      });
    }
    return (
      <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Customer Invoices'
          extra={[
            <Select
                key='1'
                maxTagTextLength={10}
                showSearch
                allowClear
                optionFilterProp='children'
                style={{ width: '200px', marginRight: 10 }}
                placeholder='Search by Users'
                onChange={this.selectVendorFilter}>
                {usersList && usersList}
            </Select>,
            <Input key='2' onChange={this.setKeywordFilter} placeholder="Search by Invoice/ShipmentID/Shipment Name" style={{ width: 330 }} />,
          ]}
        />
        <div className='ag-theme-balham' style={{ height: 'calc(100% - 54px - 23px)', padding: '10px' }}>
          <AgGridReact
            reactNext={true}
            onGridReady={this.gridReady}
            rowSelection='multiple'
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={this.columnDefinitions}
            // rowData={[{invoice:'GRO43242-254-3',created: 'May 31, 2019',user:'Shiva Teja Bodapati',shipID:'FBA15H0WMCQP',shipName:'Dan_06_04_2019_ABE8',paid:'Dan_06_04_2019_ABE8',product:213,cost:'123.3',qty:43}]}
            rowData={[]}
            rowHeight={30}
            getRowNodeId={({ id }) => id}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
            sideBar={sideBar}
            onSelectionChanged={this.handleSelectionChange}
            defaultColDef={this.defaultColDef}
            onSortChanged={this.onSortChange}
            onFilterChanged={this.onFilterChange}
          />
        </div>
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
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    );
  }
}

export default Grid;



