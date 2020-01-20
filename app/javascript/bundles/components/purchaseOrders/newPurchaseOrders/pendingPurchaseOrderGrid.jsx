import PropTypes from 'prop-types';
import React from 'react';
import moment from 'moment';
import { round } from 'lodash';
import { AgGridReact } from 'ag-grid-react';
import { Tooltip, Tag, Form, Input, Spin, Pagination, Button, Select, PageHeader, DatePicker, Divider, Upload, message, Icon, Col, Row } from 'antd';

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
    const { getPendingPurchaseOrders } = this.props;
    getPendingPurchaseOrders();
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

  onChange = (date, dateString) => {
    console.log(date, dateString);
  }

  displayFiltersForPendingPO = () => {
    return (
      <div style={{ height: '40px', float: 'right', marginTop: '20px' }}>
        <Select
          key='1'
          showSearch
          optionFilterProp='children'
          style={{ width: '200px', marginRight: '10px' }}
          placeholder='Select Vendors'
          onChange={this.selectVendorFilter}>
        </Select>
        <Select
          key='2'
          showSearch
          optionFilterProp='children'
          style={{ width: '140px', marginRight: '10px' }}
          placeholder='Select Status'
          onChange={this.selectVendorFilter}>
        </Select>
        <DatePicker key='3' style={{ marginRight: '10px' }} onChange={this.onChange} />
        <Input key='4' style={{width: '200px'}} placeholder='Search'></Input>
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
      headerName: 'PO',
      field: 'po_name',
      width: 210,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Created',
      field: 'created_at',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Customer',
      field: 'vendor.user.full_name',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Vendor',
      field: 'vendor.name',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SUPPLIER',
      field: 'vendor.warehouse_vendor.name',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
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
    }, {
      headerName: 'ORDERS Qty',
      field: 'order_qty',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'CONFIRMED Qty',
      field: 'confirmed_qty',
      width: 135  ,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Received Qty',
      field: 'received_quantity',
      width: 115,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Total Shipped Qty',
      field: 'total_shipped_pack',
      width: 140,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Missing Qty',
      field: 'missing_quantity',
      width: 110,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'ORDERS E.COST',
      field: 'order_e_cost',
      width: 140,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'CONFIRMED E.COST',
      field: 'confiremd_e_cost',
      width: 158,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Actions',
      width: 90,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;
        return (
          <div style={{textAlign:'center'}}>
            <Tooltip placement='left' title='Download Purchase Order PDF'>
              <Button
                style={{ width:35,marginRight:5 }}
                size='small'
                onClick={() => {
                  this.handleDownloadPurchaseOrderPDF(data);
                }}
                >
                <Icon type='download' />
              </Button>
            </Tooltip>
          </div>
        );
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



