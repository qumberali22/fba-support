import React from "react";
import { Drawer, Spin, Row, Col, PageHeader, Pagination, Icon, Input, Table, Tag, Button, Modal, notification, Select, Tooltip } from 'antd';
import { AgGridReact } from "ag-grid-react";
import { findIndex, round } from 'lodash';
import moment from 'moment';

const formatValue = (value) => {
  value = (value || 0);
  return `$${value.toFixed(2)}`;
}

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
    const { getPurchaseOrderDetails } = this.props;
    getPurchaseOrderDetails();
  }

  componentWillUnmount(){
    const { clearReducerState } = this.props;
    clearReducerState();
  }

  state = {
    isDrawerVisibleForConfirmation: false,
    isRowSelected: false,
    selectedRows: []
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
      field: 'checkboxColumn',
      menuTabs: [],
      pinned: true,
      width: 40,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      sortable: false,
    },
    {
      headerName: 'ID',
      field: 'po_name',
      width: 100,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Created At',
      field: 'created_at',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Name',
      field: 'vendor.user.full_name',
      width: 280,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKU',
      field: 'vendor.name',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKU Status',
      field: 'vendor.warehouse_vendor.name',
      width: 110,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'ASIN',
      field: 'pending_status',
      width: 140,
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
      headerName: 'VendorSKU',
      field: 'order_qty',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'UPC',
      field: 'confirmed_qty',
      width: 135  ,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Prep Estimate',
      field: 'received_quantity',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Order Quantity',
      field: 'total_shipped_pack',
      width: 140,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Received Quantity',
      field: 'missing_quantity',
      width: 145,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Order Cost',
      field: 'order_e_cost',
      width: 140,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Cost',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'PackCount',
      field: 'missing_quantity',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'PackCost',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'BBP',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Profit',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'SalesRank',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },{
      headerName: 'Margin',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'FBAfee',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'ComPCT',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },{
      headerName: 'ComFee',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'EST',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },{
      headerName: 'Offer',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },{
      headerName: 'FBM',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },{
      headerName: 'ItemID',
      field: 'confiremd_e_cost',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },{
      headerName: "Actions",
      width: 100,
      pinned: 'right',
      cellRendererFramework: ({data}) => {
        return (
          <div style={{ textAlign: 'center' }}>
            <Button
              size='small'
              key="delete"
              icon='delete'>
            </Button>
          </div>
        );
      },
    }
  ];

  refreshGrid = () => {
    const { getPurchaseOrderDetails } = this.props;
    getPurchaseOrderDetails();
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getPurchaseOrderDetails } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getPurchaseOrderDetails();
  }

  onPageChange = (pageNumber) => {
    const { getPurchaseOrderDetails,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getPurchaseOrderDetails();
  }

  onSortChange = (params) => {
    const { setSortOptions, getPurchaseOrderDetails } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getPurchaseOrderDetails();
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getPurchaseOrderDetails } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getPurchaseOrderDetails();
  }, 500)

  handleSelectionChange = (params) => {
    const selectedRows = params.api.getSelectedNodes().map(({ data }) => ({
      ...data
    }));
    if (selectedRows.length){
      this.setState({
        isRowSelected: true,
        selectedRows
      });
    } else {
      this.setState({
        isRowSelected: false,
        selectedRows: []
      });
    }
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  clearLocalState = () => {
    this.setState({
      selectedRows: [],
      isDrawerVisibleForConfirmation: false,
      isRowSelected: false
    });
    this.gridApi.deselectAll();
  }

  renderDrawerForOrderConfirmation = () => {
    const { isDrawerVisibleForConfirmation, selectedRows } = this.state;
    const { addresses } = this.props;
    const tableData = selectedRows && selectedRows.map(({po_name, order_qty, po_index, id}) => {
      return {
        key: id,
        asin: po_index,
        name: po_name,
        quantity: order_qty
      };
    });
    
    const columns = [
      {
        title: 'ASIN',
        dataIndex: 'asin',
        key: 'asin',
      },
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
      },
      {
        title: 'Order Quantity',
        dataIndex: 'quantity',
        key: 'quantity',
      },
    ];
    let addressList = [];
    if (addresses && addresses.length) {
      addressList = addresses.map(({id, name}) => {
        return <Option key={id}>{name}</Option>;
      });
    }
    return (
      <div>
        <Drawer
          title='Purchase Order Confirmation'
          width='50%'
          style={{marginTop:'55px'}}
          closable={true}
          onClose={this.clearLocalState}
          maskClosable={false}
          destroyOnClose={true}
          visible={isDrawerVisibleForConfirmation}>
            <div>
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ marginBottom: '40px' }}>Order Summary</h3>
                <Row>
                  <Col span={12}>
                    <h5>Ship To:</h5>
                    <Select
                      optionFilterProp='children'
                      showSearch
                      style={{ width: '80%' }}
                      onChange={this.selectVendorFilter}>
                      {addressList}
                    </Select>
                    <Tooltip title='Add a new Vendor Address'>
                      <Button style={{ marginLeft: 5 }} type='primary' icon='plus'></Button>
                    </Tooltip>
                  </Col>
                  <Col span={12}>
                    <h5>Ship From:</h5>
                    <Select
                      optionFilterProp='children'
                      showSearch
                      style={{ width: '80%' }}
                      onChange={this.selectVendorFilter}>
                      {addressList}
                    </Select>
                    <Tooltip title='Add a new Company Address'>
                      <Button style={{ marginLeft: 5 }} type='primary' icon='plus'></Button>
                    </Tooltip>
                  </Col>
                </Row>
                <Table 
                  style={{ marginTop: '20px', marginBottom: '45px' }}
                  pagination={false}
                  bordered
                  size='small'
                  dataSource={tableData}
                  columns={columns} 
                />
              </div>
            </div>
            <div
              style={{
                height: '110px',
                position: 'absolute',
                bottom: 0,
                width: '100%',
                borderTop: '1px solid #e8e8e8',
                padding: '10px 16px',
                textAlign: 'right',
                left: 0,
                background: '#fff',
                borderRadius: '0 0 4px 4px',
              }}>
              <Button
                style={{marginRight:'20px'}}
                type='primary'
                onClick={this.clearLocalState}>
                Close
              </Button>
            </div>
        </Drawer>
      </div>
    );
  }


  render() {
    const { isRowSelected } = this.state;
    const { purchaseOrders, pagination, total_records, fetching } = this.props;
    return (
      <div id="mainDivForPurchaseOrderDetails" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Vendor Name goes here'
          extra={[
            <Button key='1' type='primary' icon='download'>Export Selected</Button>,
            <Button key='2' type='primary' icon='check-circle'>Check SKU</Button>,
            <Button key='3' type='primary' disabled={!isRowSelected} style={{ marginRight: 10 }} onClick={() => this.setState({isDrawerVisibleForConfirmation: true})} icon='login'>Confirm</Button>,
            <Input key='4' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search" style={{ width: 220 }} />,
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
        {this.renderDrawerForOrderConfirmation()}
      </div>
    );
  }
}

export default Grid;
