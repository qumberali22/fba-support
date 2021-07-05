import React from 'react';
import XLSX from 'xlsx';
import { Input, Space } from 'antd';
import downloadCsv from 'download-csv';
import { notification, Form, Button, Select, PageHeader, Upload, message, Icon, Col, Row, Spin, Pagination, Tooltip, Modal, DatePicker, Tabs } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round, invert, isNull } from 'lodash'
import moment from 'moment';
import { ORDER_ITEM_STATES } from '../../constants/aoStatus'
import upload from '../../actions/utils/uploadJsonToS3';
import CheckIcon from '@material-ui/icons/Check';
import InfoIcon from '@material-ui/icons/Info';
import KeyboardBackspaceIcon from '@material-ui/icons/KeyboardBackspace';
import VAProcessingForm from './VAProcessingForm';
const { Option } = Select;
const { TabPane } = Tabs;
message.config({ top: 60 });
const { RangePicker } = DatePicker;
class OrdersGrid extends React.Component {
  state = {
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: [],
    isVAModalVisible: false,
    activeOrder: null,
    activeTab: "New",
    activeType: "Tab"

  }
  componentDidMount() {
    const { getOrders, resetFilters, addToFilters } = this.props || {};
    resetFilters();
    const data = {
      field: "tab",
      operator: "equal",
      value: 'New'
    }
    addToFilters(data);
    getOrders();
  }
  closeVAModal = () => {
    this.setState({
      activeOrder: null,
      isVAModalVisible: false,
    })
  }

  showVAModal = (data) => {
    this.setState({
      activeOrder: data ,
      isVAModalVisible: true,
    })
  }
  showOrderItemInfo = (data) => {
    this.setState({
      activeType: "Info",
      activeOrder: data
    })
  }
  showOrderItemTabs = () => {
    this.setState({
      activeType: "Tab"
    })
  }
  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    resizable: true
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
      headerName: 'Title',
      field: 'title',
      width: 200,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'SKU',
      field: 'sku',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'OrderId',
      field: 'order.marketplaceOrderId',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Type',
      field: 'order.shipNode',
      width: 110,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Status',
      field: 'status',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'AO Status',
      field: 'aoStatus',
      width: 150,
      cellRendererFramework: (params) => {
        const { aoStatus } = params.data;
        return (
          <span>{Object.keys(ORDER_ITEM_STATES).find(k=>ORDER_ITEM_STATES[k]===aoStatus)}</span>
        )
      }
    }, {
      headerName: 'Quantity',
      field: 'quantity',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Price',
      field: 'price',
      width: 100,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Ship To',
      children: [{
        headerName: 'Name',
        field: 'order.sourceOrderAddress.name',
        width: 100,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'Line 1',
        field: 'order.sourceOrderAddress.address1',
        width: 100,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'Line 2',
        field: 'order.sourceOrderAddress.address2',
        width: 100,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'Zip Code',
        field: 'order.sourceOrderAddress.postalCode',
        width: 80,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'City',
        field: 'order.sourceOrderAddress.city',
        width: 90,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'State',
        field: 'order.sourceOrderAddress.state',
        width: 70,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }]
    }, {
      headerName: 'Date',
      children: [
        {
          headerName: 'Purchase',
          field: 'order.orderDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).format('YYYY-MM-DD hh:mm:ss') : 'N/A'
        },
        {
          headerName: 'Estimated Delivery',
          field: 'order.estimatedDeliveryDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).format('YYYY-MM-DD hh:mm:ss') : 'N/A'
        },
        {
          headerName: 'Expected Ship',
          field: 'order.estimatedShipDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).format('YYYY-MM-DD hh:mm:ss') : 'N/A'
        }
      ]
    }, {
      headerName: 'Actions',
      width: 130,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const data = params.data;
        return (
        <div style={{display: "flex", alignItems: "center", justifyContent: "center"}}>
          {(this.state.activeTab === "Processed" || this.state.activeTab === "Issue")  &&
            <Tooltip title='Mark Fulfilled By VA'>
                <Button
                    style={{ width:35, marginRight: '15px' }}
                    size='small'
                    onClick={() => this.showVAModal(data)}
                    >
                    <CheckIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
                </Button>
            </Tooltip>
          }
          {this.state.activeTab === "Processed" &&
            <Tooltip title='Order Item Info'>
              <Button
                  style={{ width:35 }}
                  size='small'
                  onClick={() => this.showOrderItemInfo(data)}
                  >
                  <InfoIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
              </Button>
            </Tooltip>
          }
        </div>
        )
      }
    }
  ]

  onPageSizeChange = (current, per_page) => {
    const { setPerPage, getOrders } = this.props;
    setPerPage(per_page);
    getOrders();
  }

  onPageChange = (pageNumber) => {
    const { setPageNum, getOrders } = this.props;
    setPageNum(pageNumber);
    getOrders();
  }

  refreshGrid = () => {
    const { getOrders, setPageNum } = this.props || {};
    setPageNum(1);
    getOrders();
  }
  searchOrder = _.debounce(function (event) {
    const { getOrders, addToFilters } = this.props || {};
    const searchText = event.target.value;
    const data = {
      field: "searchText",
      operator: "contains",
      value: searchText
    }
    addToFilters(data);
    getOrders();
  }, 500);
  resetFilters = () => {
    const { resetFilters, getOrders } = this.props || {};
    resetFilters();
    getOrders();
  }
  handleChangeRange = (range) => {
    const { getOrders, resetFilters, addToFilters } = this.props || {};
    const startDate = range[0].format();
    const endDate = range[1].format();
    const data = {
      field: "processingDate",
      operator: "equal",
      value: [startDate, endDate]
    }
    resetFilters();
    addToFilters(data);
    getOrders();
  }

  handleExportOrders = (dates) => {
    const { exportOrders } = this.props || {};
    exportOrders(dates);
  }
  tabsCallback = (key) => {
    const { getOrders, setPageNum, addToFilters } = this.props || {};
    this.setState({ activeTab: key });
    const data = {
      field: "tab",
      operator: "equal",
      value: key
    }
    setPageNum(1);
    addToFilters(data);
    getOrders();
  }
  ordersGrid = () => {
    const { orders: redOrder } = this.props;
    const { pagination, total, orders } = redOrder;
    const { per_page, page_num } = pagination || {};
    return (
      <>
        <div className="ag-theme-balham" style={{ height: 'calc(100% - 140px)', padding: '10px', paddingTop: 0 }}>
          <Spin style={{ height: '100%'}} tip="Loading ..." spinning={false}>
            <div style={{ height: '100%', margin: '0px 0px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={false}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={orders}
                rowHeight={30}
                enableCellTextSelection={true}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
              />
            </div>
          </Spin>
        </div>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={page_num}
                defaultPageSize={per_page ? per_page : 25}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={this.onPageSizeChange}
                showQuickJumper
                total={total}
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
      </>
    )
  }
  render() {
    const { orders: redOrder, markCompleted, getOrders } = this.props;
    const { filters } = redOrder;
    const dateFilter = filters.find(item => item.field === "processingDate");
    const { isVAModalVisible, activeOrder, activeTab, activeType } = this.state;
    return (
      <div id='main-div-auto-ordering-upload' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <div className="ag-theme-balham" style={{ height: '50px', padding: '10px', display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Row>
            <Input
              suffix={
                <Tooltip title="Order Id/Title/SKU">
                  <Icon type="question-circle" />
                </Tooltip>
              }
              key="2"
              onChange={(e) => {
                e.persist();
                this.searchOrder(e);
              }}
              placeholder="Search Order"
              style={{ width: 200, marginLeft: 5 }}
            />
          </Row>
          <Row>
            {activeTab === "Processed" &&
              <>
                <RangePicker
                  onChange={this.handleChangeRange}
                  style={{marginRight: 5}}
                />
                <Tooltip title={!dateFilter ? "Select date first" : "Export"}>
                  <Button
                    key="2"
                    type="primary"
                    disabled = {!dateFilter ? true: false}
                    onClick={() => this.handleExportOrders(dateFilter.value)}
                  > Export </Button>
                </Tooltip>
              </>
            }
          </Row>
        </div>
        { activeType === "Tab" ?
          <Tabs defaultActiveKey="1" onChange={this.tabsCallback}>
            <TabPane tab="New" key="New">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab="In Queue" key="In Queue">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab="Processed" key="Processed">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab="Shipped" key="Shipped">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab="Issue" key="Issue">
              {this.ordersGrid()}
            </TabPane>
          </Tabs>
          :
          <>
            <KeyboardBackspaceIcon onClick={this.showOrderItemTabs}/>
            <div className="order-item-boxes-wrapper">
              <div className="order-item-info-box">
                <h1 className="order-item-info-box-heading">Customer Info</h1>
                <div>
                  <h3 className="info-item-heading">Shipping Name</h3>
                  <p className="info-item-sub-heading">Jason Mammoa</p>
                </div>
                <div>
                  <h3 className="info-item-heading">Email</h3>
                  <p className="info-item-sub-heading" >jason.mammoa@gmail.com</p>
                </div>
                <p className="info-item-sub-heading" >Address 1</p>
                <p className="info-item-sub-heading" >Address 2</p>
                <p className="info-item-sub-heading" >Reciever Name</p>
                <p className="info-item-sub-heading" >City</p>
                <p className="info-item-sub-heading" >State</p>
                <p className="info-item-sub-heading" >Postal Code</p>
                <p className="info-item-sub-heading" >Country</p>
                <p className="info-item-sub-heading" >Phone Number</p>
              </div>
              <div className="order-item-info-box">
                <h1 className="order-item-info-box-heading">Total Cost Details</h1>
                <div className="order-item-info-flex-col">
                  <div>
                    <h3 className="info-item-heading">Total Price</h3>
                    <p className="info-item-sub-heading">20</p>
                  </div>
                  <div>
                    <h3 className="info-item-heading">Total Cost</h3>
                    <p className="info-item-sub-heading" >10</p>
                  </div>
                  <div>
                    <h3 className="info-item-heading">Profit</h3>
                    <p className="info-item-sub-heading" >3</p>
                  </div>
                </div>
                <div className="order-item-info-flex-col">
                  <div>
                    <h3 className="info-item-heading">AO Price</h3>
                    <p className="info-item-sub-heading">20</p>
                  </div>
                  <div>
                    <h3 className="info-item-heading">Supplier Price</h3>
                    <p className="info-item-sub-heading" >10</p>
                  </div>
                  <div>
                    <h3 className="info-item-heading">Profit</h3>
                    <p className="info-item-sub-heading" >3</p>
                  </div>
                </div>
                <div>
                  <h3 className="info-item-heading">Break Even Price</h3>
                  <p className="info-item-sub-heading" >3</p>
                </div>
                <div>
                  <h3 className="info-item-heading">Order Date</h3>
                  <p className="info-item-sub-heading" >2021 july 1 12:00:00 pm</p>
                </div>
                <div>
                  <h3 className="info-item-heading">Expected Ship Date</h3>
                  <p className="info-item-sub-heading" >2021 july 1 12:00:00 pm</p>
                </div>
                <div>
                  <h3 className="info-item-heading">Expected Delivery date</h3>
                  <p className="info-item-sub-heading" >2021 july 1 12:00:00 pm</p>
                </div>
                <div>
                  <h3 className="info-item-heading">Marketplace Status</h3>
                  <p className="info-item-sub-heading" >Acknowledged</p>
                </div>
                <div>
                  <h3 className="info-item-heading">Refreshed At</h3>
                  <p className="info-item-sub-heading" >2021 july 1 12:00:00 pm</p>
                </div>
              </div>
              <div className="order-item-info-box">
                <h1 className="order-item-info-box-heading">Order Status {" "}<span className="order-item-status-container">Processed</span></h1>
                <table style={{width: "100%"}}>
                  <tr style={{backgroundColor: "darkgray"}}>
                    <th>Created By</th>
                    <th>Added On</th>
                    <th>Note</th>
                  </tr>
                  <tr>
                    <td>AO_BOT</td>
                    <td>2021 july 1</td>
                    <td>Shipped</td>
                  </tr>
                  <tr>
                    <td>AO_BOT</td>
                    <td>2021 july 1</td>
                    <td>Shipped</td>
                  </tr>
                  <tr>
                    <td>FETCH_ORDER_BOT</td>
                    <td>2021 july 1</td>
                    <td>Shipped</td>
                  </tr>
                </table>
              </div>
            </div>
          </>
        }
        <VAProcessingForm
         isVAModalVisible={isVAModalVisible}
         closeVAModal={this.closeVAModal}
         markCompleted={markCompleted}
         getOrders={getOrders}
         activeOrder={activeOrder}
        />
      </div>
    );
  }
}

export default OrdersGrid;
