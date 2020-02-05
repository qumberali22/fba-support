import PropTypes from 'prop-types';
import React from 'react';
import moment from 'moment';
import { round } from 'lodash';
import { AgGridReact } from 'ag-grid-react';
import { Tooltip, Tag, Form, Input, Spin, Pagination, Button, Select, PageHeader, DatePicker, Divider, Upload, message, Icon, Col, Row } from 'antd';
import pendingPoStatus from '../../../constants/poStatuses';

const { Option } = Select;

const defaultColDef = {
  singleClickEdit: true,
  resizable: true,
  sortable: false
}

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
  componentDidMount(){
    const { getPendingPurchaseOrders, getVendors } = this.props;
    getPendingPurchaseOrders();
    getVendors();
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

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getPendingPurchaseOrders } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getPendingPurchaseOrders();
  }

  onPageChange = (pageNumber) => {
    const { getPendingPurchaseOrders,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getPendingPurchaseOrders();
  }

  displayHeaderInfoForPendingPO = () => {
    return (
      <div style={{ height: '80px' }}>
        <h4>Pending</h4>
        <p style={{textAlign: 'center', marginTop: '20px'}}>
          This is the confirmed PO. Once you have clicked <b>Send </b> in previous table, it will show here.
        </p>
        <p style={{ textAlign: 'center', marginTop: '-12px'}}>
          Now your products can be processed within Inbound Page by
          FBA.support warehouse or your own warehouse.
        </p>
        <Divider style={{ marginTop: '-12px', border: '1px solid' }}/>
      </div>
    );
  }

  onDateChange = (date) => {
    const dateFilterValue = date ? moment(date).format('MM-DD-YYYY') : null;

    const { setDateFilter, setPageNumber, getPendingPurchaseOrders } = this.props;
    setDateFilter(dateFilterValue);
    setPageNumber(1);
    getPendingPurchaseOrders();
  }

  onKeywordFilterChange = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getPendingPurchaseOrders } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getPendingPurchaseOrders();
  }, 500)

  selectPoStatus = (status) => {
    const { setPoStatusFilter, setPageNumber, getPendingPurchaseOrders } = this.props;
    setPoStatusFilter(status);
    setPageNumber(1);
    getPendingPurchaseOrders();
  }

  selectVendorFilter = (vendorId) => {
    const { setVendorNameFilter, setPageNumber, getPendingPurchaseOrders } = this.props;
    setVendorNameFilter(Number(vendorId));
    setPageNumber(1);
    getPendingPurchaseOrders();
  }

  displayFiltersForPendingPO = () => {
    const { vendors, fetchingForVendors } = this.props;
    let vendorNamesList = [];

    const statuses = pendingPoStatus.map(({ key, value }) => {
      return <Option key={key}>{value}</Option>;
    });
    if (vendors && vendors.length) {
      vendorNamesList = vendors.map(({id, name}) => {
        return <Option key={id}>{name}</Option>;
      });
    }
    return (
      <div style={{ height: '40px', float: 'right', marginTop: '20px' }}>
        <Select
          key='1'
          loading={fetchingForVendors}
          allowClear
          showSearch
          optionFilterProp='children'
          style={{ width: '220px', marginRight: '5px' }}
          placeholder='Search by Vendors'
          onChange={this.selectVendorFilter}>
          {vendorNamesList && vendorNamesList}
        </Select>
        <Select
          key='2'
          showSearch
          allowClear
          optionFilterProp='children'
          style={{ width: '150px', marginRight: '5px' }}
          placeholder='Select PO Status'
          onChange={this.selectPoStatus}>
            {statuses}
        </Select>
        <DatePicker format='LL' key='3' style={{ marginRight: '5px', width: '170px' }} onChange={this.onDateChange} />
        <Input key='4' onChange={(e) => { e.persist(); this.onKeywordFilterChange(e); }} placeholder='Search by PO Name' style={{ width: '200px' }} />
      </div>
    );
  }

  renderGridContentForPendingPO = () => {
    return (
      <div style={{ height: '100%', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
        {this.displayHeaderInfoForPendingPO()}
        {this.displayFiltersForPendingPO()}
        {this.displayGridForPendingPO()}
      </div>
    );
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  columnDefinitions = [
    {
      headerName: 'Vendor',
      field: 'vendor.name',
      width: 220,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'PO Name',
      field: 'po_name',
      width: 200,
      cellRendererFramework: ({ value }) => {
        if (value) {
          return <div>
            <Button size='small' style={{ fontSize: '13px' }} type='link'>{value}</Button>
          </div>;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Date',
      field: 'created_at',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKU',
      field: 'sku_count',
      width: 80,
      cellRenderer: ({ value }) => {
        if (value || value >= 0) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Quantity',
      field: 'order_qty',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Cost',
      field: 'order_e_cost',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Status',
      field: 'pending_status',
      width: 100,
      cellRendererFramework: ({ value }) => {
        if (value) {
          return <div>
            <Tag 
              color={
                value === 'Completed' ? '#23C220' : 
                value === 'Rep Payout' ? '#EA9604' : 
                value === 'Invoice' ? '#3033F7' : 
                value === 'Inbound' ? '#E53838' : 
                value === 'Payment' ? '#9A34EA' : 
                value === 'Confirmed' ? '#EF62DE' :
                '#40A2FF'}>
                {value}
            </Tag>
          </div>;
        }
        return <div>N/A</div>;
      }
    }
  ];

  refreshGrid = () => {
    const { getPendingPurchaseOrders } = this.props;
    getPendingPurchaseOrders();
  }

  displayGridForPendingPO = () => {
    const { purchaseOrders, pagination, total_records, fetching } = this.props;
    return (
      <div style={{ marginTop: '60px', height: 'calc(100% - 10px - 80px - 40px)' }}>
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={purchaseOrders}
              rowHeight={30}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              onSelectionChanged={this.handleSelectionChange}
              defaultColDef={defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
            />
          </div>
        </Spin>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '36px' }}>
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

  render() {
    return (
      <div id='mainDivForPendingPurchaseOrder' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <div style={{ height: '100%', paddingLeft: '20px', paddingRight: '20px' }}>
          {this.renderGridContentForPendingPO()}
        </div> 
      </div>
    );
  }
}

export default Grid;



