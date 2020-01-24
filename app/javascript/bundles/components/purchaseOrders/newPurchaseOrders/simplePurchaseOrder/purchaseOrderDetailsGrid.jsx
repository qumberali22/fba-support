import React from "react";
import { Drawer, Spin, Row, Col, PageHeader, Pagination, Icon, Input, Table, Tag, Button, Modal, Form, Select, Tooltip } from 'antd';
import { AgGridReact } from "ag-grid-react";
import { findIndex, round } from 'lodash';
import CompanyAddressForm from '../simplePurchaseOrder/addressFormComponents/companyAddressForm';
import VendorAddressForm from '../simplePurchaseOrder/addressFormComponents/vendorAddressForm';

const { Option } = Select;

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
    const queryString = location.pathname;
    const formattedQueryString = queryString.split('/');
    const vendorId = Number(formattedQueryString[3]);

    const { getPurchaseOrderDetails } = this.props;
    getPurchaseOrderDetails(vendorId).then(({payload}) => {
      const { vendor_addresses, company_addresses } = payload;
      if (vendor_addresses && vendor_addresses.length){
        const { id } = vendor_addresses.find(({ default_address }) => default_address);
        this.setState({
          defaultVendorAddress: id
        });
      }
      if (company_addresses && company_addresses.length){
        const { id } = company_addresses.find(({ default_address }) => default_address);
        this.setState({
          defaultCompanyAddress: id
        });
      }
    });
  }

  componentWillUnmount(){
    const { clearReducerState } = this.props;
    clearReducerState();
  }

  state = {
    isModalForVendorAddressVisible: false,
    isDrawerVisibleForConfirmation: false,
    isRowSelected: false,
    selectedRows: [],
    defaultVendorAddress: '',
    defaultCompanyAddress: '',
    isModalForCompanyAddressVisible: false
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
      field: 'id',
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
      field: 'vendortitle',
      width: 300,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKU',
      field: 'sku',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKU Status',
      field: 'sku_status',
      width: 110,
      cellRendererFramework: ({ value }) => {
        if (value) {
          return <div>
            <Tag 
              color={value === 'OK' ? '#23C220' : '#FF4848'}>
              {value}
            </Tag>
          </div>;
        }
        return <div>N/A</div>;
      }
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return `<a target="_blank" href='https://sellercentral.amazon.com/productsearch?q=${value}'>${value}</a>`;
        }
        return 'N/A';
      }
    }, {
      headerName: 'VendorSKU',
      field: 'vendorsku',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'UPC',
      field: 'upc',
      width: 135  ,
      cellRenderer: ({ value }) => {
        if (value){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Prep Estimate',
      field: 'prep_fee_estimate',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Order Quantity',
      field: 'order_quantity',
      width: 140,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Case Quantity',
      field: 'case_quantity',
      width: 145,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },{
      headerName: 'Order Cost',
      field: 'order_cost',
      width: 140,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Cost',
      field: 'cost',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'PackCount',
      field: 'packcount',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'PackCost',
      field: 'packcost',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'BBP',
      field: 'buyboxprice',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Profit',
      field: 'profit',
      width: 130,
      cellStyle: ({value}) => (!value || value.length === 0) ? {'text-align': 'center'} : (value < 0)  ? {'background-color': 'red', color: 'white', 'text-align': 'center'} : {'background-color': '#54FF48', 'text-align': 'center', color: 'black'},
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'SalesRank',
      field: 'salesrank',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },{
      headerName: 'Margin',
      field: 'margin',
      width: 130,
      cellRenderer: ({ value }) => this.formatPercent(value)
    },{
      headerName: 'FBAfee',
      field: 'fbafee',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'ComPCT',
      field: 'commissionpct',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },{
      headerName: 'ComFee',
      field: 'commissiionfee',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'EST',
      field: 'salespermonth',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Offer',
      field: 'totaloffers',
      width: 130,
      cellRenderer: ({ value }) =>  (value >= 0) ? value : 'N/A'
    },{
      headerName: 'FBM',
      field: 'fbmoffers',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },{
      headerName: 'ItemID',
      field: 'item_id',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }
  ];

  refreshGrid = () => {
    const { vendorId, getPurchaseOrderDetails } = this.props;
    getPurchaseOrderDetails(vendorId);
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

  closeModalForCompanyAddress = () => {
    this.setState({
      isModalForCompanyAddressVisible: false
    });
  }

  closeModalForVendorAddress = () => {
    this.setState({
      isModalForVendorAddressVisible: false
    });
  }

  selectVendorAddress = (vendorAddressId) => {
    this.setState({
      defaultVendorAddress: vendorAddressId
    });
  }

  selectCompanyAddress = (companyAddressId) => {
    this.setState({
      defaultCompanyAddress: companyAddressId
    });
  }

  renderDrawerForOrderConfirmation = () => {
    const { isDrawerVisibleForConfirmation, selectedRows, isModalForVendorAddressVisible, isModalForCompanyAddressVisible, defaultVendorAddress, defaultCompanyAddress } = this.state;
    const { companyAddresses, vendorAddresses, vendorId, companyId } = this.props;
    const tableData = selectedRows && selectedRows.map(({asin, vendortitle, order_quantity, order_cost, id}) => {
      return {
        key: id,
        asin,
        name: vendortitle,
        quantity: order_quantity,
        cost: this.formatAmount(order_cost)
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
      {
        title: 'Order Cost',
        dataIndex: 'cost',
        key: 'cost',
      }
    ];
    let companyAddressList = [];
    let vendorAddressList = [];
    if (companyAddresses && companyAddresses.length) {
      companyAddressList = companyAddresses.map(({id, title, default_address}) => {
        return <Option key={id} value={id}>{default_address ? `${title} (DEFAULT)` : title}</Option>;
      });
    }
    if (vendorAddresses && vendorAddresses.length) {
      vendorAddressList = vendorAddresses.map(({id, title, default_address}) => {
        return <Option key={id} value={id}>{default_address ? `${title} (DEFAULT)` : title}</Option>;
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
                    <h5>Ship From:</h5>
                    <Select
                      value={defaultVendorAddress}
                      optionFilterProp='children'
                      showSearch
                      style={{ width: '80%' }}
                      onChange={this.selectVendorAddress}>
                      {vendorAddressList}
                    </Select>
                    <Tooltip title='Add a new Vendor Address'>
                      <Button onClick={() => this.setState({isModalForVendorAddressVisible: true})} style={{ marginLeft: 5 }} type='primary' icon='plus'></Button>
                    </Tooltip>
                  </Col>
                  <Col span={12}>
                    <h5>Ship To:</h5>
                    <Select
                      value={defaultCompanyAddress}
                      optionFilterProp='children'
                      showSearch
                      style={{ width: '80%' }}
                      onChange={this.selectCompanyAddress}>
                      {companyAddressList}
                    </Select>
                    <Tooltip title='Add a new Company Address'>
                      <Button onClick={() => this.setState({isModalForCompanyAddressVisible: true})} style={{ marginLeft: 5 }} type='primary' icon='plus'></Button>
                    </Tooltip>
                  </Col>
                </Row>
                <div style={{ marginTop: '20px', height: '330px', overflowY: 'auto', border: '2px solid' }}>
                  <Table
                    pagination={false}
                    bordered
                    size='small'
                    dataSource={tableData}
                    columns={columns} 
                  />
                </div>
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
                Confirm
              </Button>
            </div>
        </Drawer>
        <CompanyAddressForm
          vendorId={vendorId}
          selectCompanyAddress={this.selectCompanyAddress}
          closeModalForCompanyAddress={this.closeModalForCompanyAddress}
          isModalForCompanyAddressVisible={isModalForCompanyAddressVisible}
          {...this.props} 
        />
        <VendorAddressForm
          companyId={companyId}
          selectVendorAddress={this.selectVendorAddress}
          closeModalForVendorAddress={this.closeModalForVendorAddress}
          isModalForVendorAddressVisible={isModalForVendorAddressVisible}
          {...this.props} 
        />
      </div>
    );
  }


  render() {
    const { isRowSelected } = this.state;
    const { purchaseOrders, pagination, total_records, fetching, vendorName } = this.props;
    return (
      <div id="mainDivForPurchaseOrderDetails" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title={vendorName}
          extra={[
            <Button key='1' type='danger' icon='delete' disabled={!isRowSelected}>Delete</Button>,
            <Button key='2' type='primary' disabled={!isRowSelected} icon='reload'>Refresh</Button>,
            <Button key='3' type='primary' disabled={!isRowSelected} icon='download'>Export Selected</Button>,
            <Button key='4' type='primary' disabled={!isRowSelected} icon='check-circle'>Check SKU</Button>,
            <Button key='5' type='primary' disabled={!isRowSelected} style={{ marginRight: 10 }} onClick={() => this.setState({isDrawerVisibleForConfirmation: true})} icon='login'>Confirm</Button>,
            <Input key='6' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search" style={{ width: 220 }} />,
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
