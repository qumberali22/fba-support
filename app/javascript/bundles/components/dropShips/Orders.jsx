import React, { Component, Fragment } from 'react';
import { Col, PageHeader, Pagination, Row, Spin, Button, notification, Input, Tooltip, Icon, DatePicker, Select, Statistic, Card, Modal, Form, Upload, Switch, Typography } from 'antd';
const { Text } = Typography;
import { AgGridReact } from 'ag-grid-react';
import CheckIcon from '@material-ui/icons/Check';
import moment from 'moment';
import { round, extend } from 'lodash';
import VAProcessingForm from './VAProcessingForm.jsx';
import { ORDER_ITEM_STATES, ORDER_ITEM_STATES_MESSAGES } from '../../constants/aoStatus'

const { RangePicker } = DatePicker;
const { Option } = Select;
let notificationKey = '';

class Orders extends Component {

  state = {
    status: {},
    isVAModalVisible: false,
    activeOrder: null,
    isUserDeliveryDateModalVisible: false,
    userDeliveryDateFormData: {
      userDeliveryDate: moment().utc(),
      trackingId: ''
    },
    uploadLabelSwitch: false
  }

  componentDidMount() {
    const { getOrders, getSupplierSetting } = this.props
    getOrders().then(({ payload }) => {
      const { returns } = payload.combined_stats;
      notificationKey = `open${Date.now()}`
      if (returns > 0) {
        notification.warning({
          message: `Warning`,
          description: `You have ${returns} cancelled order, please upload return label`,
          top: 65,
          duration: 0,
          key: notificationKey
        });
      }
    })
    getSupplierSetting();
  }

  componentWillUnmount() {
    notification.close(notificationKey);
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
    if ((amount || amount === 0) && (amount !== 'N/A')) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  handleDropDownChange = (value, id) => {
    const { updateOrderItem, getOrders } = this.props;
    updateOrderItem({ id, orderStatus: value }).then(({ payload }) => {
      const { success } = payload || {};
      if (success) {
        getOrders()
      }
    });
  }

  shipToAddress = ({ ship_city, ship_country, ship_postal_code, ship_state }) => {
    let addressStr = '';
    ship_city ? (addressStr = addressStr + `${ship_city},`) : addressStr;
    ship_state ? (addressStr = addressStr + `${ship_state} `) : addressStr;
    ship_postal_code ? (addressStr = addressStr + `${ship_postal_code},`) : addressStr;
    ship_country ? (addressStr = addressStr + `${ship_country}`) : addressStr;
    return addressStr;
  }

  showVAModal = (data) => {
    const { activeTab } = this.state;
    const { order: { sourceOrderAddress }, status } = data;
    if (['Canceled', 'Refunded', 'Shipped'].includes(status) || !sourceOrderAddress?.postalCode) {
      notification.warning({
        message: 'Warning',
        description: `Order status is ${status}`,
        top: 65
      });
    }
    this.setState({
      activeOrder: data ,
      isVAModalVisible: true,
    });
  }

  closeVAModal = () => {
    this.setState({
      activeOrder: null,
      isVAModalVisible: false,
    })
  }

  getRowStyle = (params) => {
    const { status, order: { returnLabelUrl, warehouseId } } = params.data;
    if ( status === 'Canceled' && !returnLabelUrl && warehouseId ) { // Upgrade
      return { background: '#ffa39e' };
    }
    return { background: 'white' };
  };

  uploadFileProps = {
    name: "file",
    accept: "image/*,.pdf",
    action: "https://www.mocky.io/v2/5cc8019d300000980a055e76",
    headers: {
      authorization: "authorization-text",
    },
  };

  getBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  convertBase64toBuffer = (file) => {
    const lts = file.split(',')[1];
    const buffer = Buffer.from(lts, 'base64')
    return buffer;
  }

  uploadFile = (event, id) => {
    const { updateOrder, getOrders } = this.props;
    const file = event.file;
    Promise.all([
      this.getBase64(file)
    ]).then(([buffer]) => {
      const bufferToUploadonS3 = this.convertBase64toBuffer(buffer)
      const s3Bucket = new AWS.S3({
        region: "us-west-2",
        accessKeyId: "AKIAJX3R3YWN6LGJMASQ",
        secretAccessKey: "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"
      });
      const params = {
        Key: file.name,
        Body: bufferToUploadonS3,
        Bucket: 'shipping-calculator-labels',
        ContentType: file.type,
        ACL: "public-read",
      };
      s3Bucket.putObject(params)
        .send((err) => {
          if (err) {
            notification.error({
              message: 'Uploading Label FAILED',
              description: 'Uploading Label Failed',
              top: 65
            });
          } else {
            notification.success({
              message: 'Label Upload Successfully',
              description: 'Label Upload Successfully',
              top: 65
            });
            const fileUrl = `https://shipping-calculator-labels.s3.us-west-2.amazonaws.com/` + file.name;
            updateOrder({id, returnLabelUrl: fileUrl}).then(() => {
              getOrders();
            });
          }
        });
    })
  };
  
  columnDefinition = [
    {
      headerName: 'Amazon',
      children: [
        {
          headerName: 'Title',
          feild: 'title',
          width: 280,
          cellRenderer: ({ data }) => {
            const { title, imageUrl, product_name } = data || {};
            return `<img style='margin-right:10px' width='30px' height='30px' src='${imageUrl ? imageUrl : '/assets/no-image.png'}' />${title || ''}`;
          },
          exportRenderer: ({ value }) => value || 'N/A'
        },
        {
          headerName: 'Order Id',
          field: 'id',
          width: 170,
          cellRendererFramework: (params) => {
            const { data } = params;
            const { order } = data || {};
            const { marketplaceOrderId } = order || {};
            if (marketplaceOrderId) {
              return <div>{marketplaceOrderId}</div>
            }
            return <div>N/A</div>
          }
        },
        {
          headerName: 'Seller SKU',
          field: 'sku',
          width: 120,
          cellRendererFramework: ({ value }) => value ? <div>{value}</div> : <div>N/A</div>
        },
        {
          headerName: 'ASIN',
          field: 'asin',
          width: 120,
          cellRendererFramework: ({ value }) => value ? <div>{value}</div> : <div>N/A</div>
        },
        {
          headerName: 'Quantity',
          field: 'quantity',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value >= 0) {
              return value
            }
            return 'N/A'
          }
        },
        {
          headerName: 'Sale Price',
          field: 'price',
          width: 110,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'Total Price',
          width: 110,
          cellRendererFramework: (params) => {
            const { price, tax, shipping } = params.data;
            return (
              <span>{ this.formatAmount(price + tax + shipping) }</span>
            )
          }
        },
        {
          headerName: 'Status',
          field: 'status',
          width: 100,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        }
      ]
    },
    {
      headerName: 'Status Message',
      field: 'aoStatus',
      width: 150,
      cellRendererFramework: (params) => {
        const { aoStatus } = params.data;
        return (
          <span>{ORDER_ITEM_STATES_MESSAGES[aoStatus]}</span>
        )
      }
    },
    {
      headerName: 'Packaging Fee',
      field: 'packagingFee',
      width: 150,
      cellRendererFramework: (params) => {
        const { packagingFee, order: { warehouseId } } = params.data;
        return (
          <span>{ warehouseId ? packagingFee ? packagingFee : 0 : 'N/A' }</span>
        )
      }
    },
    {
      headerName: 'Two Step Shipping Fee',
      field: 'shippingFee',
      width: 150,
      cellRendererFramework: (params) => {
        const { actualShippingFee, shippingFee, order: { warehouseId } } = params.data;
        return (
          <span>{ warehouseId ? actualShippingFee ? actualShippingFee : shippingFee || 0 : 'N/A' }</span>
        )
      }
    },
    {
      headerName: 'Source Order',
      children: [
        {
          headerName: 'OrderId',
          width: 170,
          cellRendererFramework: (params) => {
            const { supplierOrder } = params.data;
            return (
              <span>{ supplierOrder && supplierOrder.sourceOrderId || 'N/A' }</span>
            )
          }
        },
        {
          headerName: 'Total Cost',
          width: 120,
          cellRendererFramework: (params) => {
            const data = params.data;
            const amazonOrderTotal = round(data.supplierOrder?.orderTotal, 2)
            return (
            <div style={{display: "flex", alignItems: "center", justifyContent: "center"}}>
              {this.formatAmount(amazonOrderTotal)}
            </div>
            )
          }
        },
        {
          headerName: 'Credit Card',
          field: 'supplierOrder.creditCardNum',
          width: 170,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
      ]
    },
    {
      headerName: 'Ship To',
      children: [
        {
          headerName: 'Sale Support Id',
          field: 'order.ssId',
          width: 100,
          cellRendererFramework: (params) => {
            const { ssId } = params.data?.order;
            return (
              <div >
                {ssId ? ssId : "N/A"}
              </div>
            )
          }
        },
        {
          headerName: 'First Name',
          field: 'orders.warehouse.name',
          width: 170,
          cellRendererFramework: (params) => {
            const { warehouseId, warehouse, sourceOrderAddress, ssId } = params.data?.order;
            let { name: customerName } = sourceOrderAddress || {};
            const name = customerName ? customerName : "N/A";
            return (
              <div >
                {name}
              </div>
            )
          }
        },
        {
          headerName: 'Last Name',
          field: 'orders.warehouse.name',
          width: 170,
          cellRendererFramework: (params) => {
            const { ssId } = params.data?.order;
            return (
              <div >
                {ssId ? ssId : "N/A"}
              </div>
            )
          }
        },
        {
          headerName: 'Line 1',
          field: 'order.warehouse.address1',
          width: 100,
          cellRendererFramework: (params) => {
            const { warehouseId, warehouse, sourceOrderAddress } = params.data?.order;
            const address1 = warehouseId ? warehouse?.address1 : sourceOrderAddress?.address1;
            return <span>{address1}</span>
          }
        }, {
          headerName: 'Line 2',
          field: 'order.warehouse.address2',
          width: 100,
          cellRendererFramework: (params) => {
            const { warehouseId, warehouse, sourceOrderAddress } = params.data?.order;
            const address2 = warehouseId ? warehouse?.address2 : sourceOrderAddress?.address2;
            return <span>{address2 ? address2 : "N/A"}</span>
          }
        }, {
          headerName: 'Zip Code',
          field: 'order.warehouse.postalCode',
          width: 80,
          cellRendererFramework: (params) => {
            const { warehouseId, warehouse, sourceOrderAddress } = params.data?.order;
            const postalCode = warehouseId ? warehouse?.postalCode : sourceOrderAddress?.postalCode;
            return <span>{postalCode}</span>
          }
        }, {
          headerName: 'City',
          field: 'order.warehouse.city',
          width: 90,
          cellRendererFramework: (params) => {
            const { warehouseId, warehouse, sourceOrderAddress } = params.data?.order;
            const city = warehouseId ? warehouse?.city : sourceOrderAddress?.city;
            return <span>{city}</span>
          }
        }, {
          headerName: 'State',
          field: 'order.warehouse.state',
          width: 70,
          cellRendererFramework: (params) => {
            const { warehouseId, warehouse, sourceOrderAddress } = params.data?.order;
            const state = warehouseId ? warehouse?.state : sourceOrderAddress?.state;
            return <span>{state}</span>
          }
        }
      ]
    }, 
    {
      headerName: 'Date',
      children: [
        {
          headerName: 'Purchase Date',
          field: 'order.orderDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
        },
        {
          headerName: 'Estimated Delivery',
          field: 'order.estimatedDeliveryDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
        },
        {
          headerName: 'Ship By Date',
          field: 'order.estimatedShipDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
        }
      ]
    },
    {
      headerName: 'Created At',
      field: 'createdAt',
      width: 190,
      cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
    },
    {
      headerName: 'Updated At',
      field: 'updatedAt',
      width: 190,
      cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
    },
    {
      headerName: 'Label Tracking Id',
      width: 160,
      cellRendererFramework: ({data}) => {
        const { order } = data;
        return (
          <div >
            {order && order.trackingId ? order.trackingId : 'N/A'}
          </div>
        )
      }
    },
    {
      headerName: 'Warehouse Delivery Date',
      field: 'estimatedDeliveryDate',
      width: 160,
      pinned: 'right',
      cellRendererFramework: ({data}) => {
        const { supplierOrder } = data;
        return (
          <div >
            {supplierOrder && supplierOrder.userDeliveryDate ? supplierOrder.userDeliveryDate : 'N/A'}
          </div>
        )
      }
    },
    {
      headerName: 'Profit',
      width: 90,
      pinned: 'right',
      cellRendererFramework: (params) => {walmartOrderTotal
        const data = params.data;
        const amazonOrderTotal = data.price +  data.shipping;
        const walmartOrderTotal = data.supplierOrder?.orderTotal;
        const { shippingFee = 0, packagingFee = 0, actualShippingFee = 0, tax = 0, order: { warehouseId } } = data || {};
        const twoStepShippingFee = actualShippingFee ? actualShippingFee : shippingFee || 0;
        let profit = amazonOrderTotal - walmartOrderTotal - tax;
        if (warehouseId) {
          profit = profit - twoStepShippingFee - packagingFee;
        }
        return (
          <div style={{display: "flex", alignItems: "center", justifyContent: "center"}}>
            {data.supplierOrder ? this.formatAmount(profit) : "N/A"}
          </div>
        )
      }
    },
    {
      headerName: 'Max Orderable Price',
      width: 130,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const data = params.data;
        const { price, shipping, tax, shippingFee, packagingFee = 2, order: { warehouseId } } = data;
        const priceWithTax = price + shipping + tax;
        const totalPrice = priceWithTax * 85 * 0.01;
        const twoStepFee = data.order?.warehouseId ? shippingFee + packagingFee : 0;
        let maxPrice = totalPrice;
        if (warehouseId) {
          maxPrice = maxPrice  - twoStepFee;
        }
        return (
          <div style={{display: "flex", alignItems: "center", justifyContent: "center"}}>
            {round(maxPrice,2)}
          </div>
        )
      }
    },
    {
      headerName: 'User Status',
      field: 'user_status',
      pinned: 'right',
      width: 170,
      cellRendererFramework: ({ data }) => {
        const { id, orderStatus } = data || {}
        return orderStatus ? <Select defaultValue={orderStatus} style={{ width: '100%' }} onChange={(value) => this.handleDropDownChange(value, id)} size="small">
          <Option value="Ordered">Ordered</Option>
          <Option value="Refunded">Refunded</Option>
          <Option value="Cancelled">Cancelled</Option>
        </Select> :
          <Select style={{ width: '100%' }}  placeholder="Select" onChange={(value) => this.handleDropDownChange(value, id)} size="small">
            <Option value="Ordered">Ordered</Option>
            <Option value="Refunded">Refunded</Option>
            <Option value="Cancelled">Cancelled</Option>
          </Select>
      }
    },
    {
      headerName: 'Actions',
      width: 150,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const data = params.data;
        const { order: { returnLabelUrl, warehouseId, id }, status } = data;
        const { userDeliveryDate } = data?.supplierOrder || {};
        const isUploadEnable = status === 'Canceled' && warehouseId ? true : false;
        return (
          <div style={{ display: "flex", alignItems: "center", justifyContent: 'flex-end' }}>
            <Tooltip title={ data.supplierOrderId ? 'Edit Source Order Details' : 'Mark Fulfilled By VA'}>
              <Button
                style={{ width: 35, marginRight: '5px' }}
                size='small'
                onClick={() => this.showVAModal(data)}
              >
                <CheckIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
              </Button>
            </Tooltip>
          { !userDeliveryDate && data.supplierOrderId ?
            <Tooltip title={"Update Warehouse Delivery Date Info"}>
              <Button
                style={{ width: 35, marginRight: '15px' }}
                size='small'
                onClick={() => this.showUserDeliveryDateModal(data)}
              >
                <Icon type="edit" style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
              </Button>
            </Tooltip>
            :
            <></>
          }
          {returnLabelUrl ?
            <Tooltip title='Download Amazon Return Label'>
              <Button
                style={{ width: 35, marginRight: '5px' }}
                size='small'
                onClick={() => window.open(returnLabelUrl)}
              >
                <Icon type="download" style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green", fontSize: '20px' }} /> 
              </Button>
            </Tooltip>
            : ""
          }
          {isUploadEnable ?
            <Upload
              fileList={[]}
              onChange={(e) => this.uploadFile(e, id)}
              beforeUpload={() => {
                return false;
              }}
              {...this.uploadFileProps}
            >
              <Tooltip title='Upload Amazon Return Label'>
                <Button
                  style={{ width: 35, marginRight: '5px' }}
                  size='small'
                >
                  <Icon type="upload" style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green", fontSize: '20px' }} />
                </Button>
              </Tooltip>
            </Upload>
            : ""
          }
          </div>
        )
      }
    }
  ]

  refreshGrid = () => {
    const { getOrders, getSupplierSetting } = this.props
    getOrders();
    getSupplierSetting();
  }

  changePage = (pageNumber) => {
    const { setPageNumber, getOrders } = this.props;
    setPageNumber(pageNumber);
    getOrders();
  }

  onPageSizeChange = (current, per_page) => {
    const { setPerPage, getOrders } = this.props;
    setPerPage(per_page);
    getOrders()
  }

  inputChangeHandler = _.debounce(({ target: { value } }) => {
    const { setKeywordFilter, getOrders, setPageNumber } = this.props;
    setPageNumber(1);
    setKeywordFilter(value);
    getOrders();
  }, 500);

  setUserStatus = (value) => {
    const { setUserStatus, getOrders, setPageNumber } = this.props;
    setPageNumber(1);
    setUserStatus(value);
    getOrders();
  };


  handleRangePicker = (val) => {
    const { setDateRange, getOrders, setPageNumber } = this.props;
    const date = val.map((item) => moment(item));
    setPageNumber(1);
    setDateRange(date);
    getOrders()
  }

  showUserDeliveryDateModal = (data) => {
    this.setState({
      isUserDeliveryDateModalVisible: true,
      activeOrder: data
    });
  }

  closeUserDeliveryDateModal = () => {
    this.setState({
      activeOrder: null,
      isUserDeliveryDateModalVisible: false,
    })
  }

  handleUserDeliveryChange = (itemValue, itemKey) => {
    const { userDeliveryDateFormData } = this.state;
    this.setState({
      userDeliveryDateFormData: {
        ...userDeliveryDateFormData,
        [itemKey]: itemValue
      },
    })
  }

  handleUserDeliveryModalChange = (data) => {
    const { supplierOrderId } = data;
    const { updateSupplierOrder, getOrders } = this.props;
    const { userDeliveryDateFormData } = this.state;
    updateSupplierOrder({id: supplierOrderId, ...userDeliveryDateFormData}).then(() => {
      getOrders();
    });
    this.closeUserDeliveryDateModal();
  }

  toggleCancelledOrders = (showCancelled) => {
    this.setState({uploadLabelSwitch: showCancelled});
    const { getOrders, setPageNumber, setCancelledOrderFilter } = this.props || {};
    setPageNumber(1);
    setCancelledOrderFilter(showCancelled);
    getOrders();
  }

  render() {
    const { fetchingForOrders, orders, pagination, total_records, combined_stats, getOrders, setting, markCompleted, getNearestWarehouse, updateSupplierOrder, updateFinancialReport } = this.props;
    const { isVAModalVisible, activeOrder, isUserDeliveryDateModalVisible, uploadLabelSwitch } = this.state;

    return (
      <Fragment>
        <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
          <div style={{ padding: '0 23px', marginBottom: '13px' }}>
            <Spin spinning={fetchingForOrders} tip="Loading ....." size="small">
              <Row gutter={16}>
                <Col span={6}>
                  <Card size="small">
                    <Statistic title="Total Purchased" value={combined_stats.totalPurchased ? `${combined_stats['totalPurchased']}` : 'N/A'} />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card size="small">
                    <Statistic title="Total Refunded" value={combined_stats.totalRefunded ? `${combined_stats['totalRefunded']}` : 'N/A'} />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card size="small">
                    <Statistic title="Total Profit" value={combined_stats.totalSales ? `$${round(combined_stats['totalProfit'], 2)}` : 'N/A'} />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card size="small">
                    <Statistic title="Total Sales" value={combined_stats.totalSales ? `$${round(combined_stats['totalSales'], 2)}` : 'N/A'} />
                  </Card>
                </Col>
              </Row>
            </Spin>
          </div>
          <PageHeader
            style={{ height: '54px' }}
            extra={[
              <Row>
                <div key="1" style={{display: 'flex', alignItems: 'center', marginLeft: '15px'}}>
                  <Text key='1' style={{ marginRight: 20, fontWeight: '800', fontSize: '15px' }}>Upload Return Label Orders</Text>
                  <Switch key='2' style={{ marginRight: 5 }} defaultChecked={uploadLabelSwitch} onChange={this.toggleCancelledOrders} />
                </div>
                <RangePicker
                  style={{ width: '200px', marginRight: '5px' }}
                  format={'YYYY MM DD'}
                  onChange={this.handleRangePicker}
                  suffixIcon={
                    <Tooltip title="Purchase Date">
                      <Icon type="question-circle" />
                    </Tooltip>
                  }
                />
                <Select style={{ width: '150px', marginRight: 10 }} getPopupContainer={trigger => trigger.parentNode} placeholder="User Status" onChange={(value) => this.setUserStatus(value)} allowClear>
                  <Option value="Ordered">Ordered</Option>
                  <Option value="Refunded">Refunded</Option>
                  <Option value="Cancelled">Cancelled</Option>
                </Select>
                <Input
                  key="3"
                  placeholder="Search"
                  style={{ width: '180px' }}
                  suffix={
                    <Tooltip
                      title="Amazon Order ID /SKU /ASIN / Source Order Id"
                    >
                      <Icon type="question-circle" />
                    </Tooltip>
                  }
                  onChange={(e) => {
                    e.persist();
                    this.inputChangeHandler(e)
                  }}
                />
              </Row>
            ]}
          />
          <div id="mainDivForDropShipsOrdersGrid" style={{ height: 'calc(100% - 184px)' }}>
            <Spin tip="Lodaing ....." spinning={fetchingForOrders} size="large">
              <div className="ag-theme-balham" style={{ height: '100%', padding: '0 23px' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  deltaRowDataMode={true}
                  animateRows={true}
                  defaultColDef={this.defaultColDef}
                  columnDefs={this.columnDefinition}
                  rowData={orders}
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
            </Spin>
          </div>
          <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  style={{ float: 'right' }}
                  current={pagination.page_no}
                  defaultPageSize={pagination.per_page ? pagination.per_page : 25}
                  pageSizeOptions={['25', '50', '100']}
                  showSizeChanger
                  onShowSizeChange={this.onPageSizeChange}
                  showQuickJumper
                  total={total_records}
                  onChange={this.changePage}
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
        {isVAModalVisible && <VAProcessingForm
         isVAModalVisible={isVAModalVisible}
         closeVAModal={this.closeVAModal}
         getOrders={getOrders}
         activeOrder={activeOrder}
         setting={setting}
         markCompleted={markCompleted}
         getNearestWarehouse={getNearestWarehouse}
         updateSupplierOrder={updateSupplierOrder}
         updateFinancialReport={updateFinancialReport}
        />}
        <Modal 
          title="User Delivery Date and Tracking Info"
          okText="Submit"
          maskClosable={false}
          destroyOnClose={true}
          visible={isUserDeliveryDateModalVisible}
          onCancel={() => this.closeUserDeliveryDateModal()}
          onOk={() => this.handleUserDeliveryModalChange(activeOrder)}
        >
          <div style={{ textAlign: 'center' }}>
            <Form layout='vertical'>
              <Row gutter={12} style={{display: "flex", alignItems: "center", justifyContent: "space-between"}}>
                <Col >
                  <Form.Item 
                    label="Tracking Id"
                    name="trackingId"
                    rules={[{ required: true }]}
                  >
                    <Input onChange={e => this.handleUserDeliveryChange(e.target.value, 'trackingId')} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col >
                  <Form.Item 
                    label="Delivery Date"
                  >
                    <DatePicker format='DD/MM/YYYY' allowClear={false} defaultValue={moment().utc()} disabledDate={(date) => date && date < moment().utc().startOf('day')} onChange={value => this.handleUserDeliveryChange(value, 'userDeliveryDate')} />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </div>
        </Modal>
      </Fragment>
    );
  }
}

export default Orders;
