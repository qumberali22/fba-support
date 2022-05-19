import React from 'react';
import { Input, Space } from 'antd';
import { Button, Select, message, Icon, Col, Row, Spin, Pagination, Tooltip, Modal, DatePicker, Tabs, Switch, Typography, notification, Form, Divider } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import moment from 'moment';
import _ from 'lodash';
import LabelIcon from '@material-ui/icons/Label';
import CallMissed from '@material-ui/icons/CallMissed';
import CheckIcon from '@material-ui/icons/Check';
import LabelProcessingForm from './LabelProcessingForm';
import StrandedOrderForm from './StrandedOrderForm';
import OrderItemsGrid from './OrderItems';
import StrandedOrdersGrid from './StrandedOrdersGrid';
import { CARRIERS } from '../../constants/aoStatus';

const { Text } = Typography;
const { Option } = Select;
const { confirm } = Modal;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

message.config({ top: 60 });
const url = new URL(window.location.href);
const tab = url.searchParams.get('tab');
class OrdersGrid extends React.Component {
  state = {
    activeFulfillment: null,
    isLabelModalVisible: false,
    isOrderItemsDrawerVisible: false,
    selectedOrder: null,
    activeSource: 'All',
    cancelledOrderSwitch: false,
    isStrandedModalVisible: false,
    isStrandedOrdersDrawerVisible: false
  }
  componentDidMount() {
    const { getOrders, resetFilters, addToFilters } = this.props || {};
    let key = `open${Date.now()}`;
    resetFilters();
    const data = {
      field: "tab",
      operator: "equal",
      value: 'All'
    }
    addToFilters(data);
    getOrders().then(({ payload }) => {
      const { returnCounts } = payload;
      if (returnCounts > 0) {
        notification.warning({
          message: `Warning`,
          description: `You have ${returnCounts} cancelled order, please download return label and return the order`,
          top: 65,
          duration: 0,
          key,
          btn: (
            <div>
              <Button
                style={{ margin: '10px'}}
                onClick={ () => {
                  notification.close(key)
                }}
              >
                Skip
              </Button>
              <Button
                style={{ margin: '10px'}}
                onClick={ () => {
                  notification.close(key)
                  notification.close(key)
                  this.toggleCancelledOrders(true)
                }}
              >
                View All
              </Button>
            </div>
          )
        });
      }
    });
  }
  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    resizable: true
  }

  toggleCancelledOrders = (value) => {
    const { getOrders, setPageNum, addToFilters } = this.props || {};
    this.setState({cancelledOrderSwitch: value})
    const data = {
      field: "aoCancelled",
      operator: "equal",
      value: value
    }
    setPageNum(1);
    addToFilters(data);
    getOrders();
  }

  toggleMissingOrders = (value) => {
    const { getOrders, setPageNum, addToFilters } = this.props || {};
    let data = {};
    if (value) {
      data = {
        field: "missingOrder",
        operator: "equal",
        value: value
      }
    } else {
      data = {
        field: "missingOrder",
        operator: "equal",
        value: null
      }
    }
    setPageNum(1);
    addToFilters(data);
    getOrders();
  }

  closeLabelModal = () => {
    const { clearShippingRates } = this.props;
    this.setState({
      activeFulfillment: null,
      isLabelModalVisible: false
    });
    clearShippingRates();
  }

  showLabelModal = (data) => {
    const { labelUrl } = data;
    if (labelUrl) {
      window.open(labelUrl);
    } else {
      this.setState({
        activeFulfillment: data,
        isLabelModalVisible: true,
      })
    }
  }

  showOrderItemsDrawer = (data) => {
    this.setState({
      isOrderItemsDrawerVisible: true,
      selectedOrder: data
    })
  }

  closeOrderItemsDrawer = () => {
    this.setState({
      isOrderItemsDrawerVisible: false
    });
  }

  markAsMissing = (id) => {
    const { getOrders, markMissing } = this.props;
    confirm({
      okText: 'Yes',
      cancelText: 'Cancel',
      title: 'Are you sure you want to Mark order as Missing?',
      onOk() {
        markMissing({ id, isMissing: true }).then(() => {
          getOrders().then(({payload}) => {
            const { dueTodayCount } = payload;
            if (dueTodayCount <= 0) {
              notification.success({
                message: 'Success',
                description: (
                  <h4>You are done for today! Go grab a cold beer!</h4>
                ),
                top: 65,
              });
            }
          });
        });
      },
      onCancel() { },
    });
  }

  generateLabel = (data) => {
    const { selectedDate } = data;
    const { getOrders, generateLabel: createLabel, updateOrder, markAsShipped, updateOrderItem } = this.props;
    if (!moment(selectedDate).isValid()) {
      notification.warning({
        message: `Warning`,
        description: `Invalid Ship Date`,
        top: 65,
        duration: 0
      });
    } else {
      createLabel(data).then(({ payload }) => {
        const { success } = payload;
        if (!success) {
          getOrders();
        } else {
          const { orderItems, marketplaceOrderId } = data;
          const { actualShippingFee } = payload;
          const count = orderItems.length;
          const perItemRate = actualShippingFee / count;
          for (let i = 0; i < count; i += 1) {
            const { id, sku, marketplaceSource, packagingFee } = orderItems[i];
            let orderItemToBeUpdated = {
              id,
              actualShippingFee: perItemRate,
              isSynced: false,
            }
            if (marketplaceSource === 'amazon') {
              orderItemToBeUpdated = {
                ...orderItemToBeUpdated,
                financialReportData: {
                  order_id: marketplaceOrderId,
                  seller_sku: sku,
                  shipping_fee: perItemRate || 0,
                  packaging_fee: packagingFee || 0
                }
              }
            }
            updateOrderItem(orderItemToBeUpdated);
          }
          updateOrder(payload).then(({ payload: success }) => {
            if (success) {
              const { selectedDate, marketplaceOrderId: purchaseOrderId, userId } = data;
              const { postalCode } = data.warehouse;
              const { trackingId: trackingNumber, carrier } = payload;
              const trackingURL = `http://walmart.com/tracking/${carrier}?&type=MP&seller_id=${userId}&promise_date=${moment(selectedDate).format('L')}&dzip=${postalCode}&tracking_numbers=${trackingNumber}`
              const shipDateTime = new Date(selectedDate).getTime();
              markAsShipped({purchaseOrderId, carrier: CARRIERS[carrier], methodCode: 'Standard', shipDateTime, trackingNumber, trackingURL}).then(() => {
                getOrders().then(({payload}) => {
                  const { dueTodayCount } = payload;
                  if (dueTodayCount <= 0) {
                    notification.success({
                      message: 'Success',
                      description: (
                        <h4>You are done for today! Go grab a cold beer!</h4>
                      ),
                      top: 65,
                    });
                  }
                });
              })
            } else {
              getOrders();
            }
          });
        };
      });
    }
  }

  voidLabel = (data) => {
    const { getOrders, deleteLabel, updateOrder } = this.props;
    const { id, shipmentId, trackingId, labelUrl, carrier } = data;
    if (labelUrl) {
      confirm({
        okText: 'Yes',
        cancelText: 'Cancel',
        title: 'Are you sure you want to Void Label?',
        onOk() {
          deleteLabel({ id, shipmentId, trackingNumber: trackingId, labelUrl, carrier }).then(({ payload }) => {
            const { success } = payload;
            if (!success) {
              getOrders();
            } else {
              updateOrder(payload).then(() => {
                getOrders();
              });
            };
          });
        },
        onCancel() { },
      });
    } else {

    }
  }

  markReturned = (id) => {
    const { getOrders, updateOrder } = this.props;
    confirm({
      okText: 'Yes',
      cancelText: 'Cancel',
      title: 'Are you sure you want to Mark order as Shipped?',
      onOk() {
        updateOrder({id, isReturned: true}).then(() => {
          getOrders();
        });
      },
      onCancel() { },
    });
  }

  columnDefinitions = [
    {
      headerName: 'Purchase Order Id',
      field: 'marketplaceOrderId',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Customer Order Id',
      field: 'marketplaceCustomerOrderId',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Source',
      field: 'marketplaceCustomerOrderId',
      width: 100,
      cellRendererFramework: (params) => {
        const { orderItems } = params.data;
        const data = orderItems.map(item => item?.source)
        return (
          <div >
            {data.join(",")}
          </div>
        )
      }
    },
    {
      headerName: 'Source Order Id',
      field: 'marketplaceCustomerOrderId',
      width: 160,
      cellRendererFramework: (params) => {
        const { orderItems } = params.data;
        const data = orderItems.map(item => item.supplierOrder?.sourceOrderId)
        return (
          <div>
            {data.join(",")}
          </div>
        )
      }
    },
    {
      headerName: 'Marketplace Source',
      width: 150,
      cellRendererFramework: (params) => {
        const { orderItems } = params.data;
        const source = orderItems[0]?.marketplaceSource
        return (
          <div>
            {source || 'N/A'}
          </div>
        )
      }
    },
    {
      headerName: 'Quantity',
      field: 'orderItems.length',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Ship To',
      children: [{
        headerName: 'Name',
        field: 'sourceOrderAddress.name',
        width: 130,
        cellRendererFramework: (params) => {
          const { ssId } = params.data;
          const { name } = params.data?.sourceOrderAddress;
          return (
            <div >
              {ssId ? `${ssId}_${name}` : name}
            </div>
          )
        }
      }, {
        headerName: 'Sale Support Id',
        field: 'ssId',
        width: 100,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      },{
        headerName: 'Line 1',
        field: 'sourceOrderAddress.address1',
        width: 100,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'Line 2',
        field: 'sourceOrderAddress.address2',
        width: 100,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'Zip Code',
        field: 'sourceOrderAddress.postalCode',
        width: 80,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'City',
        field: 'sourceOrderAddress.city',
        width: 90,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'State',
        field: 'sourceOrderAddress.state',
        width: 70,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }]
    }, {
      headerName: 'Date',
      children: [
        {
          headerName: 'Purchase',
          field: 'orderDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).utc().format('DD, MMM YYYY, h A') : 'N/A'
        },
        {
          headerName: 'Estimated Delivery',
          field: 'estimatedDeliveryDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).utc().format('DD, MMM YYYY, h A') : 'N/A'
        },
        {
          headerName: 'Expected Ship',
          field: 'estimatedShipDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).utc().format('DD, MMM YYYY, h A') : 'N/A'
        }
      ]
    },
    {
      headerName: 'Warehouse Delivery Date',
      field: 'estimatedDeliveryDate',
      width: 160,
      pinned: 'right',
      cellRendererFramework: ({data}) => {
        const { supplierOrder } = data?.orderItems[0];
        return (
          <div >
            {supplierOrder && supplierOrder.userDeliveryDate ? moment(supplierOrder.userDeliveryDate).utc().format('DD, MMM YYYY, h A') : 'N/A'}
          </div>
        )
      }
    },
    {
      headerName: 'Tracking Id',
      width: 160,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { trackingId } = params.data;
        return (
          <div >
            {trackingId ? trackingId : 'N/A'}
          </div>
        )
      }
    },
    {
      headerName: 'Actions',
      width: 170,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const data = params.data;
        const { labelUrl, returnLabelUrl, orderItems, id, isMissing, estimatedShipDate } = data;
        const { supplierOrder } = data?.orderItems[0]
        const days = moment(moment(supplierOrder.userDeliveryDate).startOf("day")).diff(moment().startOf("day"), 'days');
        const isLabelEnable = orderItems.find( (item) => {
          if(['Cancelled', 'Canceled'].includes(item.status)) return false;
          else return true;
        })
        return (
          <div style={{ display: "flex", alignItems: "center", justifyContent: 'flex-end' }}>
            <Tooltip title={ days <= 0 ? isMissing ? 'Already Marked as Missing' : 'Mark as Missing' : "You can mark order as missing only if delivery date is passed."}>
              <Button
                style={{ width: 35, marginRight: '15px',color: "green" }}
                size='small'
                disabled={isMissing || days > 0}
                onClick={() => this.markAsMissing(id)}
              >
                <CallMissed style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }}/>
              </Button>
            </Tooltip>
            <Tooltip title='Order Details'>
              <Button
                style={{ width: 35, marginRight: '15px',color: "green" }}
                icon="unordered-list"
                size='small'
                onClick={() => this.showOrderItemsDrawer(data)}
              >
              </Button>
            </Tooltip>
            { isLabelEnable ? 
              <Tooltip title={labelUrl ? 'Download Label' : 'Generate Label'}>
                <Button
                  style={{ width: 35, marginRight: '15px' }}
                  size='small'
                  onClick={() => this.showLabelModal(data)}
                >
                  {
                    labelUrl ? <Icon type="download" style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green", fontSize: '20px' }} /> : <LabelIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
                  }
                </Button>
              </Tooltip>
              :
              <></>
            }
            { returnLabelUrl ? 
              <Tooltip title='Download Amazon Return Label'>
                <Button
                  style={{ width: 35, marginRight: '15px' }}
                  size='small'
                  onClick={() => window.open(returnLabelUrl)}
                >
                <Icon type="download" style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green", fontSize: '20px' }} />
                </Button>
              </Tooltip> 
              :
              <></>
            }
            { returnLabelUrl ? 
              <Tooltip title='Mark as Shipped'>
                <Button
                  style={{ width: 35, marginRight: '15px' }}
                  size='small'
                  onClick={() => this.markReturned(id)}
                >
                <CheckIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green", fontSize: '20px' }} />
                </Button>
              </Tooltip> 
              :
              <></>
            }
            {/* <Tooltip title='Void Label'>
              <Button
                style={{ width: 35, marginRight: '15px' }}
                size='small'
                onClick={() => this.voidLabel(data)}
                disabled={!labelUrl && true}
              >
                <CancelIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
              </Button>
            </Tooltip> */}
          </div>
        )
      }
    }
  ]

  getRowStyle = (params) => {
    const { currentUser: { id } } = this.props;
    const { orderItems, isReturned, isMissing, warehouse } = params.data;
    const { status } = orderItems[0];
    let data;
    if ( ['Cancelled', 'Canceled'].includes(status) && !isReturned) {
      data = { background: '#ffa39e' };
    }
    if (isMissing) {
      data = { background: '#ffaf4eeb' };
    }
    if (id != warehouse.saleSupportUserId) {
      data = { background: '#C0C0C0' };
    }
    return data ? data : { background: 'white' };
  };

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

  searchFulfillments = _.debounce(function (event) {
    const { getOrders, addToFilters, setPageNum } = this.props || {};
    const searchText = event.target.value;
    const data = {
      field: "searchText",
      operator: "contains",
      value: searchText
    }
    setPageNum(1);
    addToFilters(data);
    getOrders();
  }, 500);

  resetFilters = () => {
    const { resetFilters, getOrders } = this.props || {};
    resetFilters();
    getOrders();
  }

  ordersGrid = () => {
    const { ordersFulfillment } = this.props;
    const { pagination, total, fulfillments, fetching } = ordersFulfillment;
    const { per_page, page_num } = pagination || {};
    return (
      <>
        <Spin style={{ height: '100%' }} tip="Loading ..." spinning={fetching}>
          <div className="ag-theme-balham" style={{ height: 'calc(100% - 50px - 32px)', padding: '10px', paddingTop: 0 }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  deltaRowDataMode={false}
                  animateRows={false}
                  defaultColDef={this.defaultColDef}
                  columnDefs={this.columnDefinitions}
                  rowData={fulfillments}
                  rowHeight={30}
                  enableCellTextSelection={true}
                  getRowNodeId={({ id }) => id}
                  pagination={false}
                  suppressRowClickSelection={true}
                  suppressPaginationPanel={true}
                  suppressScrollOnNewData={true}
                  getRowStyle={this.getRowStyle}
                />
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
        </Spin>
      </>
    )
  }

  handleSourceChange = (value) => {
    const { getOrders, addToFilters } = this.props;
    if (value === 'all') {
      const data = {
        field: "marketplaceSource",
        operator: "equal",
        value: null
      }
      addToFilters(data);
    } else {
      const data = {
        field: "marketplaceSource",
        operator: "equal",
        value: value
      }
      addToFilters(data);
    }
    this.setState({activeSource: value})
    getOrders();
  };

  closeStrandedModal = () => {
    this.setState({isStrandedModalVisible: false});
  }

  closeStrandedOrdersDrawer = () => {
    const { resetFilters } = this.props;
    resetFilters();
    this.setState({isStrandedOrdersDrawerVisible: false});
  }

  openStrandedOrdersDrawer = () => {
    const { resetFilters } = this.props;
    this.searchInput.setState({value: ''})
    this.resetFilters();
    this.setState({isStrandedOrdersDrawerVisible: true});
  }

  render() {
    const { getOrders, fetchShippingRates, fetchDimensions, updateDimensions, updateOrderItem, markStranded, currentUser, getStrandedOrders } = this.props;
    const { shippingRates, ratesLoading, fetching, dimensions, strandedOrders } = this.props.ordersFulfillment;
    const { activeFulfillment, isLabelModalVisible, isOrderItemsDrawerVisible, selectedOrder, activeSource, cancelledOrderSwitch, isStrandedModalVisible, isStrandedOrdersDrawerVisible } = this.state;

    return (
      <div id='main-div-orders-fulfillment-upload' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <div className="ag-theme-balham" style={{ height: '50px', padding: '10px', display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Input
              suffix={
                <Tooltip title="Purchase Order Id / Customer Order Id / Source Order Id / Sale Support Id / Customer Name">
                  <Icon type="question-circle" />
                </Tooltip>
              }
              ref={el => this.searchInput = el}
              key="2"
              onChange={(e) => {
                e.persist();
                this.searchFulfillments(e);
              }}
              placeholder="Search Order"
              style={{ width: 200 }}
            />
            <div style={{display: 'flex', alignItems: 'center', marginLeft: '15px'}}>
              <Text key='1' style={{ marginRight: 20, fontWeight: '800', fontSize: '15px' }}>Download Return Label Orders</Text>
              <Switch key='2' style={{ marginRight: 5 }} checked={cancelledOrderSwitch} onChange={this.toggleCancelledOrders} />
            </div>
            <Select
              
              style={{ width: 200, marginLeft: 15 }}
              defaultValue="All"
              value={activeSource}
              onChange={(value) => this.handleSourceChange(value)}
            >
              <Option value='all' key={'All'}>All</Option>
              <Option value='amazon' key={'Amazon'}>Amazon</Option>
              <Option value='walmart' key={'Walmart'}>Walmart</Option>
            </Select>
            {/* <div style={{display: 'flex', alignItems: 'center', marginLeft: '15px'}}>
              <Text key='1' style={{ marginRight: 20, fontWeight: '800', fontSize: '15px' }}>Due Today</Text>
              <Switch key='2' style={{ marginRight: 5 }} onChange={this.toggleMissingOrders} />
            </div> */}
            <Button
              style={{ marginLeft: 15 }}
              onClick={() => this.setState({isStrandedModalVisible: true})}
            >
              Mark Stranded
            </Button>
          </div>
          <Button onClick={() => {this.openStrandedOrdersDrawer()}} >
            Show Stranded Orders
          </Button>
        </div>
        {
          this.ordersGrid()
        }
        <LabelProcessingForm
          isLabelModalVisible={isLabelModalVisible}
          closeLabelModal={this.closeLabelModal}
          generateLabel={this.generateLabel}
          getOrders={getOrders}
          fetchShippingRates={fetchShippingRates}
          activeFulfillment={activeFulfillment}
          shippingRates={shippingRates}
          dimensions={dimensions}
          ratesLoading={ratesLoading}
          fetching={fetching}
          fetchDimensions={fetchDimensions}
          updateDimensions={updateDimensions}
          updateOrderItem={updateOrderItem}
        />
        <OrderItemsGrid
          isOrderItemsDrawerVisible= {isOrderItemsDrawerVisible}
          selectedOrder= {selectedOrder}
          closeOrderItemsDrawer={this.closeOrderItemsDrawer}
        />
        {
          isStrandedModalVisible ?
            <StrandedOrderForm
              isStrandedModalVisible={isStrandedModalVisible}
              closeStrandedModal={this.closeStrandedModal}
              markStranded={markStranded}
              currentUser={currentUser}
            />
          : <></>
        }
        {
          isStrandedOrdersDrawerVisible ?
            <StrandedOrdersGrid
              {...this.props}
              isStrandedOrdersDrawerVisible={isStrandedOrdersDrawerVisible}
              closeStrandedOrdersDrawer={this.closeStrandedOrdersDrawer}
              strandedOrders={strandedOrders}
            />
          : <></>
        }
      </div>
    );
  }
}

export default OrdersGrid;
