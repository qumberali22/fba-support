import React from "react";
import { Empty, Tooltip, Spin, Row, Col, PageHeader, Pagination, Icon, Input, InputNumber, Tag, Button, Modal, notification } from 'antd';
import { AgGridReact } from "ag-grid-react";
import { findIndex, round } from 'lodash';
import moment from 'moment';

const formatValue = (value) => {
  value = (value || 0);
  return `$${value.toFixed(2)}`;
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
    const { getPurchaseOrderDetails } = this.props;
    getPurchaseOrderDetails();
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
    const { getPurchaseOrderDetails } = this.props;
    getPurchaseOrderDetails();
  }

  render() {
    const { purchaseOrders, pagination, total_records, fetching } = this.props;
    return (
      <div id="mainDivForPurchaseOrderDetails" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Vendor Name goes here'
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
              rowData={purchaseOrders}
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
