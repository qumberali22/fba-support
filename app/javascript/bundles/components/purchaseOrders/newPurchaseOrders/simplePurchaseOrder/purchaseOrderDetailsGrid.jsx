import React from "react";
import { Drawer, Spin, Row, Col, PageHeader, Pagination, Icon, Input, Table, Tag, Button, Modal, Form, Select, Tooltip, notification } from 'antd';
import { AgGridReact } from "ag-grid-react";
import { isEmpty, round } from 'lodash';
import { downloadPurchaseOrderPDF } from '../../../../actions/utils/generatePDF';
import CompanyAddressForm from '../simplePurchaseOrder/addressFormComponents/companyAddressForm';
import VendorAddressForm from '../simplePurchaseOrder/addressFormComponents/vendorAddressForm';

const { confirm } = Modal;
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

let nodeToBeUpdated;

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
    pendingPoIndex: {},
    showDownloadPDFButton: false,
    showIgnoreGatedButton: false,
    isModalForVendorAddressVisible: false,
    isDrawerVisibleForConfirmation: false,
    isRowSelected: false,
    selectedRows: [],
    defaultVendorAddress: -1,
    defaultCompanyAddress: -1,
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

  showDeleteConfirm = () => {
    const deleteSelectedItems = this.handleDelete;
    confirm({
      title: 'Are you sure you want to delete the selected PO items?',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      onOk() {
        deleteSelectedItems();
      }
    });
  }

  componentDidUpdate(prevProps) {
    if (!this.props.fetchiing && this.gridApi) {
      if (this.props.purchaseOrders && this.props.purchaseOrders.length > 0) {
        if (nodeToBeUpdated && this.props.updatedPurchaseOrder && (!(isEmpty(this.props.updatedPurchaseOrder)))) {
          nodeToBeUpdated.data = this.props.updatedPurchaseOrder;
          this.gridApi.redrawRows({
            rowNodes: [nodeToBeUpdated]
          });

          nodeToBeUpdated = undefined;
          const { clearUpdatedRow } = this.props;
          clearUpdatedRow();
        }
      }
    }
  }

  updateCost = (params) => {
    if (params.newValue !== params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const cost = Number(params.newValue);
        if (cost >= 0){
          const { data, node } = params;
          const { id } = data;
          const { updatePurchaseOrder } = this.props;
          nodeToBeUpdated = node;
          updatePurchaseOrder(id, 'vendor_item', 'cost', params.newValue);
          return true;
        } else {
          notification.warning({
            message: 'Please enter a valid cost!',
            duration: 3,
            top: 60
          });
          return false;
        }
      } else {
          notification.warning({
            message: 'Please enter a valid cost!',
            duration: 3,
            top: 60
          });
        }
      }
    return false;
  }

  updatePackCount = (params) => {
    if (params.newValue !== params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const packCount = Number(params.newValue);
        if (packCount > 0){
          const { data, node } = params;
          const { id } = data;
          const { updatePurchaseOrder } = this.props;
          nodeToBeUpdated = node;
          updatePurchaseOrder(id, 'vendor_item', 'packcount', params.newValue);
          return true;
        } else {
          notification.warning({
            message: 'Please enter a valid pack!',
            duration: 3,
            top: 60
          });
          return false;
        }
      } else {
        notification.warning({
          message: 'Please enter a valid pack count!',
          duration: 3,
          top: 60
        });
      }
    }
    return false;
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
        if (value && value === 'OK') {
          return (
            <div>
              <Tag color='#23C220'>{value}</Tag>
            </div>
          );
        } else if (value && value !== 'OK'){
          return (
            <div>
              <Tooltip placement="leftBottom" title={value}>
                <Tag color='#FF4848'>{value}</Tag>
              </Tooltip>
            </div>
          );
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
      editable: true,
      valueSetter: this.updateCost,
      cellRendererFramework: (params) => {
        let { value } = params;
        if (value || value >= 0) {
          value = this.formatAmount(value);
        } else {
          value = 'N/A';
        }

        return (
          <div>
            {value}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      }
    },{
      headerName: 'PackCount',
      field: 'packcount',
      width: 130,
      editable: true,
      valueSetter: this.updatePackCount,
      cellRendererFramework: ({value}) => {
        return (
          <div>
            {value || value >= 0 ? value : 'N/A'}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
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
    const { setPageNumber, setPageSize, getPurchaseOrderDetails, vendorId } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getPurchaseOrderDetails(vendorId);
  }

  onPageChange = (pageNumber) => {
    const { getPurchaseOrderDetails,setPageNumber, vendorId } = this.props;
    setPageNumber(pageNumber);
    getPurchaseOrderDetails(vendorId);
  }

  onSortChange = (params) => {
    const { setSortOptions, getPurchaseOrderDetails, vendorId } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getPurchaseOrderDetails(vendorId);
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getPurchaseOrderDetails, vendorId } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getPurchaseOrderDetails(vendorId);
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
      showDownloadPDFButton: false,
      showIgnoreGatedButton: false,
      isDrawerVisibleForConfirmation: false,
      isRowSelected: false,
      pendingPoIndex: {}
    });
    this.gridApi.deselectAll();
  }

  mapListForDownloading = (selectedRows) => {
    const mappedList = selectedRows.map(({id, vendortitle, cost, order_quantity, upc}) => {
      const vendoritem = {
        vendortitle,
        cost,
        upc
      };
      return {
        vendoritem,
        order_quantity,
        id
      };
    });
    return mappedList;
  }

  handleDownloadPDF = () => {
    const { selectedRows, pendingPoIndex } = this.state;
    const { po_name, vendor, company_address_id, vendor_address_id } = pendingPoIndex || {};
    const { companyAddresses, vendorAddresses } = this.props;

    const defaultCompanyAddress = companyAddresses.find(({id}) => id === company_address_id);
    const { title: shipTo } = defaultCompanyAddress || {};
    const defaultVendorAddress = vendorAddresses.find(({id}) => id === vendor_address_id);
    const { title: shipFrom } = defaultVendorAddress || {};
    const { name } = vendor;
    const orderInformation = {
      name: po_name,
      vendor: name,
      date: moment().format('LL'),
      shipFrom,
      shipTo,
      account: 'VISA'
    };
    const mappedList = this.mapListForDownloading(selectedRows);
    downloadPurchaseOrderPDF({
      orderInformation,
      orderLineItems: mappedList
    });
    const { getPurchaseOrderDetails, vendorId } = this.props;
    getPurchaseOrderDetails(vendorId).then(() => {
      this.clearLocalState();
    });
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

  handleConfirm = () => {
    const { selectedRows, defaultCompanyAddress, defaultVendorAddress } = this.state;
    const purchaseOrderItemIds = selectedRows.map(({id}) => id);
    const { confirmPurchaseOrderItems, getPurchaseOrderDetails, vendorId } = this.props;
    confirmPurchaseOrderItems(purchaseOrderItemIds, defaultCompanyAddress, defaultVendorAddress).then(({payload}) => {
      const { poItems, pendingPoIndex } = payload;
      if (poItems && poItems.length){
        const invalidPoItems = poItems.filter(({sku_status}) => sku_status !== 'OK');
        if (invalidPoItems && invalidPoItems.length){
          const unGatedPoItems = invalidPoItems.filter(({sku_status}) => sku_status === 'OK');
          if (unGatedPoItems && unGatedPoItems.length){
            this.setState({
              selectedRows: poItems,
              showIgnoreGatedButton: true
            });
          } else {
            this.setState({
              selectedRows: poItems
            });
          }
        } else {
          getPurchaseOrderDetails(vendorId);
          this.setState({
            selectedRows: poItems,
            showDownloadPDFButton: true,
            pendingPoIndex
          });
        }
      } else {
        getPurchaseOrderDetails(vendorId).then(() => {
          this.clearLocalState();
        });
      }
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

  handleIgnoreGatedItems = () => {
    const { selectedRows, defaultCompanyAddress, defaultVendorAddress } = this.state;
    const unGatedItems = selectedRows.filter(({sku_status}) => sku_status === 'OK');
    const unGatedItemIds = unGatedItems.map(({id}) => id);
    const { sendUnGatedOrderItems, vendorId } = this.props;
    sendUnGatedOrderItems(unGatedItemIds, defaultCompanyAddress, defaultVendorAddress, vendorId).then(({payload: pendingPoIndex}) => {
      this.setState({
        showDownloadPDFButton: true,
        showIgnoreGatedButton: false,
        pendingPoIndex
      });
    });
  }

  renderDrawerForOrderConfirmation = () => {
    const { isDrawerVisibleForConfirmation, selectedRows, showDownloadPDFButton, isModalForVendorAddressVisible, isModalForCompanyAddressVisible, showIgnoreGatedButton, defaultVendorAddress, defaultCompanyAddress } = this.state;
    const { companyAddresses, vendorAddresses, fetching } = this.props;
    const tableData = selectedRows && selectedRows.map(({asin, vendortitle, order_quantity, order_cost, id, sku_status}) => {
      return {
        key: id,
        asin,
        name: (vendortitle && vendortitle.length) ? ((vendortitle.length > 30) ? `${vendortitle.substring(0,30)} ...` : vendortitle) : 'N/A',
        quantity: order_quantity,
        cost: this.formatAmount(order_cost),
        status: sku_status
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
        width: '20%'
      },
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
        width: '40%',
        render: text => text ? (text === 'OK' ? <p style={{color: '#0AA600'}}>{text}</p> : <p style={{color: 'red'}}>{text}</p>) : 'N/A'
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
          width='75%'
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
                      value={(defaultVendorAddress === -1) ? '' : defaultVendorAddress}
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
                      value={(defaultCompanyAddress === -1) ? '' : defaultCompanyAddress}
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
              {showIgnoreGatedButton &&
                <Button
                  icon='unordered-list'
                  onClick={this.handleIgnoreGatedItems}
                  loading={fetching}
                  style={{marginRight: '10px'}}>
                  {fetching ? 'Retrying without gated items' : 'Ignore Gated POs'}
                </Button> 
              }
              {showDownloadPDFButton &&
                <Button
                  icon='file-pdf'
                  onClick={this.handleDownloadPDF}
                  style={{marginRight: '10px'}}>
                  Download Order PDF
                </Button> 
              }
              {showDownloadPDFButton &&
                <Button
                  type='primary'
                  onClick={() => {
                    const { getPurchaseOrderDetails, vendorId } = this.props;
                    getPurchaseOrderDetails(vendorId).then(() => {
                      this.clearLocalState()
                    });
                  }}
                  style={{marginRight: '10px'}}>
                  Close without downloading PDF
                </Button> 
              }
              {(!showDownloadPDFButton) && 
                <Button
                  style={{marginRight:'20px'}}
                  type='primary'
                  disabled={(defaultCompanyAddress >= 0 && defaultVendorAddress >= 0) ? false : true}
                  loading={fetching}
                  onClick={this.handleConfirm}>
                  {fetching ? 'Confirming': 'Confirm'}
                </Button>
              }
            </div>
        </Drawer>
        <CompanyAddressForm
          selectCompanyAddress={this.selectCompanyAddress}
          closeModalForCompanyAddress={this.closeModalForCompanyAddress}
          isModalForCompanyAddressVisible={isModalForCompanyAddressVisible}
          {...this.props} 
        />
        <VendorAddressForm
          selectVendorAddress={this.selectVendorAddress}
          closeModalForVendorAddress={this.closeModalForVendorAddress}
          isModalForVendorAddressVisible={isModalForVendorAddressVisible}
          {...this.props} 
        />
      </div>
    );
  }

  handleRefresh = () => {
    const { selectedRows } = this.state;
    const purchaseOrderItemIds = selectedRows.map(({id}) => id);
    if (purchaseOrderItemIds && purchaseOrderItemIds.length){
      const { refreshPurchaseOrderItems, getPurchaseOrderDetails, vendorId } = this.props;
      refreshPurchaseOrderItems(purchaseOrderItemIds).then(() => {
        getPurchaseOrderDetails(vendorId)
      });
    } else {
      notification.warning({
        top: 65,
        message: 'REFRESH PO ITEMS',
        description: 'PO items does not exist'
      });
    }
    this.clearLocalState();
  }

  handleDelete = () => {
    const { selectedRows } = this.state;
    const purchaseOrderItemIds = selectedRows.map(({id}) => id);
    if (purchaseOrderItemIds && purchaseOrderItemIds.length){
      const { deletePurchaseOrderItems, getPurchaseOrderDetails, vendorId } = this.props;
      deletePurchaseOrderItems(purchaseOrderItemIds).then(() => {
        getPurchaseOrderDetails(vendorId).then(() => {
          this.clearLocalState();
        });
      });
    } else {
      notification.warning({
        top: 65,
        message: 'DELETE PO ITEMS',
        description: 'PO items does not exist'
      });
      this.clearLocalState();
    }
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
            <Button key='1' type='danger' icon='delete' onClick={this.showDeleteConfirm} disabled={!isRowSelected}>Delete</Button>,
            <Button key='2' type='primary' disabled={!isRowSelected} onClick={this.handleRefresh} icon='reload'>Refresh</Button>,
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
