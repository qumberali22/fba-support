import React from 'react';
import XLSX from 'xlsx';
import { Alert, Input, Space } from 'antd';
import downloadCsv from 'download-csv';
import { notification, Form, Button, Select, PageHeader, Switch, Upload, message, Icon, Col, Row, Spin, Pagination, Tooltip, Modal, DatePicker, Tabs, Typography } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round, invert, isNull } from 'lodash';
import moment from 'moment';
import AWS from "aws-sdk";
import { ORDER_ITEM_STATES, ORDER_ITEM_STATES_MESSAGES } from '../../constants/aoStatus';
import upload from '../../actions/utils/uploadJsonToS3';
import CheckIcon from '@material-ui/icons/Check';
import LabelIcon from '@material-ui/icons/Label';
import EyeIcon from '@material-ui/icons/Visibility';
import CheckCircleOutlineIcon from '@material-ui/icons/CheckCircleOutline';
import InfoIcon from '@material-ui/icons/Info';
import VerifiedUserIcon from '@material-ui/icons/VerifiedUser';
import TrendingUpIcon from '@material-ui/icons/TrendingUp';
import KeyboardBackspaceIcon from '@material-ui/icons/KeyboardBackspace';
import VAProcessingForm from './VAProcessingForm.jsx';
import VerifyMatchForm from './VerifyMatchForm.jsx';
import LabelProcessingForm from './LabelProcessingForm.jsx';
const { Text } = Typography;
const { Option } = Select;
const { confirm } = Modal;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;
const url = new URL(window.location.href);
const tab = url.searchParams.get('tab');
message.config({ top: 60 });
let returnNotificationKey = '';
let notFulfilledNotificationKey = '';
class OrdersGrid extends React.Component {
  state = {
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: [],
    isVAModalVisible: false,
    isVerifyMatchVisible: false,
    activeOrder: null,
    activeTab: tab == "verify_match" ? "Verify Match" : tab == "fulfilled" ? "Processed" : tab == "issues" ? "Issue" : "All",
    activeType: "Tab",
    isTrackingInfoModalVisible: false,
    isOrderAddressModalVisible: false,
    isOrderStatusModalVisible: false,
    activeOrderStatusOrderId: null,
    orderStatus: "None",
    notes: "",
    activeMatchId: null,
    activeTrackingOrderItemId: null,
    activeAddressOrderId: null,
    activeSource: 'All',
    uploadLabelSwitch: tab == "return_label",
    isLabelModalVisible: false,
    isUserDeliveryDateModalVisible: false,
    userDeliveryDateFormData: {
      userDeliveryDate: moment().utc(),
      trackingId: ''
    }
  }
  componentDidMount() {
    const { getOrders, resetFilters, addToFilters, getSupplierSetting } = this.props || {};
    resetFilters();
    const data = {
      field: "tab",
      operator: "equal",
      value: 'All'
    }
    if(tab == "verify_match") {
      data.value = "Verify Match";
    } else if(tab == "fulfilled") {
      data.value = "Processed";
    } else if(tab == "issues") {
      data.value = "Issue";
    } else if(tab == "return_label") {
      this.setState({ uploadLabelSwitch: true });
      data.field = "aoCancelled";
      data.value = true
    }
    addToFilters(data);
    getOrders().then(({ payload }) => {
      const { returns, notFulfilled } = payload.counts;
      if (returns > 0) {
        returnNotificationKey = `open${Date.now()}`
        notification.warning({
          message: `Warning`,
          description: `You have ${returns} cancelled order, please upload return label`,
          top: 65,
          duration: 0,
          key: returnNotificationKey
        });
      }
      if (notFulfilled > 0) {
        notFulfilledNotificationKey = `open${Date.now()}`
        notification.warning({
          message: `Warning`,
          description: `You have ${notFulfilled} order thats need to be fulfilled`,
          top: 65,
          duration: 0,
          key: notFulfilledNotificationKey
        });
      }
    });
    getSupplierSetting();
  }

  componentWillUnmount() {
    notification.close(returnNotificationKey);
    notification.close(notFulfilledNotificationKey);
  }

  closeVAModal = () => {
    this.setState({
      activeOrder: null,
      isVAModalVisible: false,
    })
  }
  closeVerifyModal = () => {
    this.setState({
      activeOrder: null,
      isVerifyMatchVisible: false,
    })
  }
  showVAModal = (data) => {
    const { activeTab } = this.state;
    let modalData = data;
    if(activeTab === "Processed") {
      const { supplierOrder: { sourceOrderId, cost, shippingCost, quantity, tax, promotions, orderTotal }, title, orderId, id } = data;
      modalData = {
        sourceOrderId,
        cost,
        shippingCost,
        quantity,
        tax,
        promotions,
        orderTotal,
        title,
        orderId,
        id
      }
    }
    this.setState({
      activeOrder: modalData ,
      isVAModalVisible: true,
    })
  }
  showVerifyModal = (id) => {
    const { getOrderItemInfo } = this.props;
    getOrderItemInfo(id);
    this.setState({
      isVerifyMatchVisible: true,
      activeMatchId: id
    });
  }
  handleOrderAdjustedCard = (id) => {
    const { updateOrderItem, getOrders } = this.props;
    confirm({
      okText: 'Yes',
      cancelText: 'Cancel',
      title: 'Are you sure you want to Adjust this Order?',
      onOk() {
        updateOrderItem({ id, adjusted: true }).then(() => {
          getOrders();
        });
      },
      onCancel() {},
    });
  }
  showUserStatusModal = (orderId) => {
    this.setState({isOrderStatusModalVisible : true, activeOrderStatusOrderId: orderId});
  }
  handleCancelOrderStatusModal = () => {
    this.setState({isOrderStatusModalVisible : false, activeOrderStatusOrderId: null, notes: "", orderStatus: "None"});
  };
  handleOkOrderStatusModal = () => {
    const { notes, orderStatus, activeOrderStatusOrderId } = this.state;
    const { updateOrderItem, getOrders } = this.props;
    updateOrderItem({ id: activeOrderStatusOrderId, orderStatus, notes }).then(() => {
      getOrders();
    });
    this.setState({isOrderStatusModalVisible : false, activeOrderStatusOrderId: null, notes: "", orderStatus: "None"});
  };
  handleOrderStatusChange = (orderStatus) => {
    this.setState({orderStatus});
  }
  handleNotesChange = (notes) => {
    this.setState({notes});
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

  showLabelModal = (data) => {
    const { labelUrl, id } = data?.order;
    if (labelUrl) {
      window.open(labelUrl);
    } else {
      const { getOrderItemCount } = this.props;
      getOrderItemCount(id).then(({ payload }) => {
        const { count } = payload;
        if (count && count > 1) {
          notification.error({
            message: `Error`,
            description: `You can not generate label of order that have more then 1 quantity`,
            top: 65
          });
        } else {
          this.setState({
            activeOrder: data,
            isLabelModalVisible: true,
          })
        }
      })
    }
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
      headerName: 'PurchaseOrderId',
      field: 'order.marketplaceOrderId',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },{
      headerName: 'CustomerOrderId',
      field: 'order.marketplaceCustomerOrderId',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Source OrderId',
      width: 200,
      cellRendererFramework: (params) => {
        const { supplierOrder } = params.data;
        return (
          <span>{ supplierOrder && supplierOrder.sourceOrderId || 'N/A' }</span>
        )
      }
    }, {
      headerName: 'Type',
      field: 'order.shipNode',
      width: 110,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Source',
      field: 'source',
      width: 110,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Source Link',
      field: 'sourceLink',
      width: 200,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Status',
      field: 'status',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Status Message',
      field: 'aoStatus',
      width: 400,
      cellRendererFramework: (params) => {
        const { aoStatus } = params.data;
        return (
          <span>{ORDER_ITEM_STATES_MESSAGES[aoStatus]}</span>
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
      headerName: 'Price After Walmart Fees',
      width: 200,
      cellRendererFramework: (params) => {
        const { price, tax, shipping } = params.data;
        return (
          <span>{ this.formatAmount(price + tax + shipping) }</span>
        )
      }
    }, 
    {
      headerName: 'Sale Support Id',
      field: 'order.ssId',
      width: 100,
      cellRendererFramework: (params) => {
        const { warehouseId, ssId } = params.data?.order;
        return (
          <div >
            {/* {warehouseId && ssId ? ssId : "N/A"} */}
            { ssId || "N/A" }
          </div>
        )
      }
    }, 
    // {
    //   headerName: 'Ship To',
    //   children: [{
    //       headerName: 'Name',
    //       field: 'orders.warehouse.name',
    //       width: 130,
    //       cellRendererFramework: (params) => {
    //         const { warehouseId, warehouse, sourceOrderAddress, ssId } = params.data?.order;
    //         const  name = warehouseId ? ssId ? `${ssId}_${warehouse.name}` : warehouse.name : sourceOrderAddress.name;
    //         return (
    //           <div >
    //             {name}
    //           </div>
    //         )
    //       }
    //     }, {
    //       headerName: 'Sale Support Id',
    //       field: 'order.ssId',
    //       width: 100,
    //       cellRendererFramework: (params) => {
    //         const { warehouseId, ssId } = params.data?.order;
    //         return (
    //           <div >
    //             {warehouseId && ssId ? ssId : "N/A"}
    //           </div>
    //         )
    //       }
    //     }, 
    //{
    //     headerName: 'Line 1',
    //     field: 'order.warehouse.address1',
    //     width: 100,
    //     cellRendererFramework: (params) => {
    //       const { warehouseId, warehouse, sourceOrderAddress } = params.data.order;
    //       const  address1 = warehouseId ? warehouse.address1 : sourceOrderAddress.address1;
    //       return <span>{address1}</span>         
    //     }
    //   }, {
    //     headerName: 'Line 2',
    //     field: 'order.warehouse.address2',
    //     width: 100,
    //     cellRendererFramework: (params) => {
    //       const { warehouseId, warehouse, sourceOrderAddress } = params.data.order;
    //       const  address2 = warehouseId ? warehouse.address2 : sourceOrderAddress.address2;
    //       return <span>{address2 ? address2 : "N/A"}</span>         
    //     }
    //   }, {
    //     headerName: 'Zip Code',
    //     field: 'order.warehouse.postalCode',
    //     width: 80,
    //     cellRendererFramework: (params) => {
    //       const { warehouseId, warehouse, sourceOrderAddress } = params.data.order;
    //       const  postalCode = warehouseId ? warehouse.postalCode : sourceOrderAddress.postalCode;
    //       return <span>{postalCode}</span>         
    //     }
    //   }, {
    //     headerName: 'City',
    //     field: 'order.warehouse.city',
    //     width: 90,
    //     cellRendererFramework: (params) => {
    //       const { warehouseId, warehouse, sourceOrderAddress } = params.data.order;
    //       const  city = warehouseId ? warehouse.city : sourceOrderAddress.city;
    //       return <span>{city}</span>         
    //     }
    //   }, {
    //     headerName: 'State',
    //     field: 'order.warehouse.state',
    //     width: 70,
    //     cellRendererFramework: (params) => {
    //       const { warehouseId, warehouse, sourceOrderAddress } = params.data.order;
    //       const  state = warehouseId ? warehouse.state : sourceOrderAddress.state;
    //       return <span>{state}</span>         
    //     }
    //   }]
    // }, 
    {
      headerName: 'Date',
      children: [
        {
          headerName: 'Purchase',
          field: 'order.orderDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).utc().format('YYYY-MM-DD hh:mm:ss') : 'N/A'
        },
        {
          headerName: 'Estimated Delivery',
          field: 'order.estimatedDeliveryDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).utc().format('YYYY-MM-DD hh:mm:ss') : 'N/A'
        },
        {
          headerName: 'Expected Ship',
          field: 'order.estimatedShipDate',
          width: 190,
          cellRenderer: ({ value }) => value ? moment(value).utc().format('YYYY-MM-DD hh:mm:ss') : 'N/A'
        }
      ]
    },
    {
      headerName: 'Source Order',
      children: [
        {
          headerName: 'Source Price',
          field: 'listerPrice',
          width: 100,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'Source Stock',
          field: 'listerStock',
          width: 100,
          cellRenderer: ({ value }) => value ? value : "N/A"
        },
        {
          headerName: 'Shipping Cost',
          width: 120,
          cellRendererFramework: (params) => {
            const data = params.data;
            const shippingCost = round(data.supplierOrder?.shippingCost, 2)
            return (
            <div style={{display: "flex", alignItems: "center", justifyContent: "center"}}>
              {this.formatAmount(shippingCost)}
            </div>
            )
          }
        }, {
          headerName: 'Total Source Cost',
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
        },{
          headerName: 'Order Status',
          width: 150,
          cellRendererFramework: (params) => {
            const { orderStatus } = params.data;
            return (
              <div style={{ display: "flex", alignItems: "center" }}>
                {orderStatus ? orderStatus : "None"}
              </div>
            )
          }
        },
      ]
    }, {
      headerName: 'Fees',
      children: [
        {
          headerName: 'Source Tax',
          field: 'supplierOrder.tax',
          width: 150,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'Shipping Fee',
          field: 'supplierOrder.shippingCost',
          width: 150,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'Source Promotions',
          field: 'supplierOrder.promotions',
          width: 150,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'Packaging Fee',
          field: 'packagingFee',
          width: 150,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'Two Step Shipping Fee',
          width: 150,
          cellRendererFramework: (params) => {
            const data = params.data;
            const { shippingFee, actualShippingFee } = data || {};
            return (
            <div style={{display: "flex", alignItems: "center", justifyContent: "center"}}>
              {this.formatAmount(actualShippingFee ? actualShippingFee : shippingFee)}
            </div>
            )
          }
        }
      ]
    }, {
      headerName: "Notes",
      field: "notes",
      width: 150,
      cellRendererFramework: (params) => {
        const { notes } = params.data;
        return (
          <div style={{display: "flex", alignItems: "center" }}>
            {notes}
          </div>
        );
      },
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
      cellRendererFramework: (params) => {
        const data = params.data;
        const walmartOrderTotal = data.price * data.quantity + data.shipping;
        const amazonOrderTotal = data.supplierOrder?.orderTotal;
        const { shippingFee = 0, packagingFee = 0, actualShippingFee = 0, tax = 0 } = data || {};
        const twoStepShippingFee = actualShippingFee ? actualShippingFee : shippingFee || 0;
        let profit = walmartOrderTotal - amazonOrderTotal - tax;
        if (data.isTwoStepEnable) {
          profit = profit - twoStepShippingFee - packagingFee;
        }
        return (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            {this.formatAmount(profit)}
          </div>
        )
      }
    }, {
      headerName: 'Max Orderable Price',
      width: 130,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { suppliers } = this.props;
        const data = params.data;
        const { price, shipping, tax, shippingFee, packagingFee = 2 } = data;
        const priceWithTax = (price * 1) + shipping + tax;
        const totalPrice = priceWithTax * 85 * 0.01;
        let lossThreshold = 0;
        if (suppliers && suppliers.setting && suppliers.setting.lossThreshold) {
          lossThreshold = suppliers.setting.lossThreshold;
        }
        let maxPrice = totalPrice + (totalPrice * lossThreshold * 0.01);
        if (data.isTwoStepEnable) {
          maxPrice = maxPrice - shippingFee - packagingFee;
        }
        return (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            {round(maxPrice, 2)}
          </div>
        )
      }
    }, {
      headerName: 'Actions',
      width: 200,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const data = params.data;
        const { order:{ returnLabelUrl, warehouseId, labelUrl = true, estimatedShipDate }, orderId, status } = data;
        const { userDeliveryDate } = data?.supplierOrder || {};
        const days = moment(moment(estimatedShipDate).startOf("day")).diff(moment().startOf("day"), 'days');
        const isUploadEnable = status === 'Cancelled' && warehouseId ? true : false;
        const isLabelEnable = warehouseId && status !== 'Cancelled' ? true : false;
        return (
        <div style={{display: "flex", alignItems: "center", justifyContent: 'flex-end'}}>
          {this.state.activeTab === "Issue" && 
            <>
            <Tooltip title='View Address'>
                <Button
                    style={{ width:35, marginRight: '5px' }}
                    size='small'
                    onClick={() => this.showAddressModal(data.id)}
                    >
                    <EyeIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
                </Button>
            </Tooltip>
            <Tooltip title='Mark Fulfilled By VA'>
                <Button
                    style={{ width:35, marginRight: '5px' }}
                    size='small'
                    onClick={() => this.showVAModal(data)}
                    >
                    <CheckIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
                </Button>
            </Tooltip>
            </>
          }
          {this.state.activeTab === "All" &&
            <Tooltip title='Order Status'>
                <Button
                    style={{ width:35, marginRight: '5px' }}
                    size='small'
                    onClick={() => this.showUserStatusModal(data.id)}
                    >
                    <Icon type="edit" style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
                </Button>
            </Tooltip>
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
              onChange={(e) => this.uploadFile(e, orderId)}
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
          {/* {this.state.activeTab === "Processed" && */}
            <Tooltip title='Order Item Info'>
              <Button
                  style={{ width:35, marginRight: '5px' }}
                  size='small'
                  onClick={() => this.showOrderItemInfo(data)}
                  >
                  <InfoIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
              </Button>
            </Tooltip>
          {/* } */}
          {this.state.activeTab === "Verify Match" &&
            <Tooltip title='Verify Match'>
              <Button
                  style={{ width:35, marginRight: '5px' }}
                  size='small'
                  onClick={() => this.showVerifyModal(data.id)}
                  >
                  <VerifiedUserIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
              </Button>
            </Tooltip>
          }
          {/* {this.state.activeTab === "All" &&
            <Tooltip title='Generate Proxy Tracking'>
              <Button
                style={{ width:35, marginRight: '5px' }}
                size='small'
                onClick={() => this.showTrackingInfoModal(data.orderId)}
                >
                <TrendingUpIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
              </Button>
            </Tooltip>
          } */}
          { this.state.activeTab === "Processed" && warehouseId ? 
              <Tooltip title={days <= 2 ? labelUrl ? 'Download Label' : 'Generate Label' : "You can generate label only if ship date is within 2 days."}>
                <Button
                  style={{ width: 35, marginRight: '15px' }}
                  size='small'
                  onClick={() => this.showLabelModal(data)}
                  disabled={days > 2}
                >
                  {
                    labelUrl ? <Icon type="download" style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green", fontSize: '20px' }} /> : <LabelIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
                  }
                </Button>
              </Tooltip>
              :
              <></>
            }
            { this.state.activeTab === "Processed" && !userDeliveryDate ?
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
          </div>
        )
      }
    }
  ]

  getRowStyle = (params) => {
    const { status, aoStatus, order: { labelUrl, returnLabelUrl, warehouseId } } = params.data;
    if ( status === 'Cancelled' && !returnLabelUrl && warehouseId ) { // Upgrade
      return { background: '#ffa39e' };
    } 
    if (status === 'Acknowledged' && labelUrl && ![ORDER_ITEM_STATES.FULFILLED, ORDER_ITEM_STATES.FULFILLED_BY_VA, ORDER_ITEM_STATES.PENDING].includes(aoStatus)) {
      return { background: '#f9ce78' };
    }
    return { background: 'white' };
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
    const { getOrders, resetFilters, addToFilters, setPageNum } = this.props || {};
    if(range[0] && range[1]) {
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
    } else {
      setPageNum(1);
      resetFilters();
      const data = {
        field: "tab",
        operator: "equal",
        value: "Processed"
      }
      addToFilters(data);
      getOrders();
    }
  }

  handleExportOrders = (dates) => {
    const { exportOrders } = this.props || {};
    exportOrders(dates);
  }
  tabsCallback = (key) => {
    const { getOrders, setPageNum, addToFilters, resetFilters } = this.props || {};
    this.setState({ activeTab: key, uploadLabelSwitch: false });
    const data = {
      field: "tab",
      operator: "equal",
      value: key
    }
    if (key === 'All') this.setState({activeSource: key});
    setPageNum(1);
    resetFilters();
    const searchValue = this.searchInput.state.value;
    const searchdata = {
      field: "searchText",
      operator: "contains",
      value: searchValue
    }
    addToFilters(searchdata);
    addToFilters(data);
    getOrders();
  }
  ordersGrid = () => {
    const { orders: redOrder } = this.props;
    const { pagination, total, orders, fetching } = redOrder;
    const { per_page, page_num } = pagination || {};
    return (
      <>
       <Spin spinning={fetching}>
          <div className="ag-theme-balham" style={{ height: 'calc(100% - 93px)', padding: '10px', paddingTop: 0 }}>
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
  showTrackingInfoModal = (orderId) => {
    const { getTrackingInfo } = this.props;
    getTrackingInfo(orderId);
    this.setState({isTrackingInfoModalVisible : true, activeTrackingOrderItemId: orderId});
  }
  showAddressModal = (orderItemId) => {
    const { getOrderAddress } = this.props;
    getOrderAddress(orderItemId);
    this.setState({isOrderAddressModalVisible : true, activeAddressOrderId: orderItemId});
  }
  handleCancelTrackingInfo = () => {
    this.setState({isTrackingInfoModalVisible : false, activeTrackingOrderItemId: null});
  };
  handleCancelOrderAddress = () => {
    const { getOrders } = this.props;
    getOrders();
    this.setState({isOrderAddressModalVisible : false, activeAddressOrderId: null});
  };
  handleVerifyMatch = () => {
    const { verifyMatch, getOrders, orders: { infoData } } = this.props;
    const { activeMatchId } = this.state;
    this.setState({isVerifyMatchVisible : false });
    verifyMatch(activeMatchId, infoData.supplier_name).then(() => {
      getOrders();
    });
  };
  handleSourceChange = (value) => {
    const { getOrders, addToFilters } = this.props;
    const { activeSource } = this.state;
    const data = {
      field: "source",
      operator: "equal",
      value: value
    }
    this.setState({activeSource: value})
    addToFilters(data);
    getOrders();
  };

  toggleCancelledOrders = (showCancelled) => {
    this.setState({uploadLabelSwitch: showCancelled});
    const { getOrders, setPageNum, addToFilters, resetFilters } = this.props || {};
    const { activeTab } = this.state;
    if(showCancelled) {
      const data = {
        field: "aoCancelled",
        operator: "equal",
        value: showCancelled
      }
      setPageNum(1);
      resetFilters();
      const searchValue = this.searchInput.state.value;
      const searchdata = {
        field: "searchText",
        operator: "contains",
        value: searchValue
      }
      addToFilters(searchdata);
      addToFilters(data);
    } else {
      const data = {
        field: "tab",
        operator: "equal",
        value: activeTab
      }
      setPageNum(1);
      resetFilters();
      const searchValue = this.searchInput.state.value;
      const searchdata = {
        field: "searchText",
        operator: "contains",
        value: searchValue
      }
      addToFilters(searchdata);
      addToFilters(data);

    }
    getOrders();
  }

  closeLabelModal = () => {
    const { clearShippingRates } = this.props;
    this.setState({
      activeOrder: null,
      isLabelModalVisible: false
    });
    clearShippingRates();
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

  generateLabel = (data) => {
    const { selectedDate } = data;
    const { getOrders, generateLabel: createLabel, updateOrder, markAsShipped, updateOrderItem } = this.props;
    if (!moment(selectedDate).isValid()) {
      notification.warning({
        message: `Warning`,
        description: `Invalid Ship Date`,
        top: 65
      });
    } else {
      createLabel(data).then(({ payload }) => {
        const { success } = payload;
        if (!success) {
          getOrders();
        } else {
          const { id } = data;
          const { actualShippingFee } = payload;
          updateOrderItem({ id, actualShippingFee, isSynced: false });
          updateOrder(payload).then((payload) => {
            const { success } = payload;
            if (success) {
              const { selectedDate, marketplaceOrderId: purchaseOrderId, userId } = data;
              const { postalCode } = data.warehouse;
              const { trackingId: trackingNumber, carrier } = payload;
              const trackingURL = `http://walmart.com/tracking/${carrier}?&type=MP&seller_id=${userId}&promise_date=${moment(selectedDate).format('L')}&dzip=${postalCode}&tracking_numbers=${trackingNumber}`
              const shipDateTime = new Date(selectedDate).getTime();
              markAsShipped({ purchaseOrderId, carrier: CARRIERS[carrier], methodCode: 'Standard', shipDateTime, trackingNumber, trackingURL }).then(() => {
                getOrders();
              })
            } else {
              getOrders();
            }
          });
        };
      });
    }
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

  render() {
    const { orders: redOrder, markCompleted, getOrders, getSupplierSetting, suppliers, fetchShippingRates, fetchDimensions } = this.props;
    const { shippingRates, ratesLoading, dimensions } = this.props.orders;
    const { filters, infoData, trackingInfoData, orderAddressData, fetching, counts, total } = redOrder;
    const {
      isVAModalVisible,
      activeOrder,
      activeTab,
      activeType,
      isTrackingInfoModalVisible,
      isOrderAddressModalVisible,
      isVerifyMatchVisible,
      isOrderStatusModalVisible,
      sourceType,
      notes,
      orderStatus,
      activeSource,
      uploadLabelSwitch,
      isLabelModalVisible,
      isUserDeliveryDateModalVisible
    } = this.state;
    const dateFilter = filters.find(item => item.field === "processingDate");
    return (
      <div id='main-div-auto-ordering-upload' style={{ height: '100%', marginLeft: '-8px', marginRight: '-8px' }}>
        <div className="ag-theme-balham" style={{ height: '50px', padding: '10px', display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Row>
            <Input
              suffix={
                <Tooltip title="Source OrderId / Walmart OrderId / Title / SKU">
                  <Icon type="question-circle" />
                </Tooltip>
              }
              ref={el => this.searchInput = el}
              key="2"
              onChange={(e) => {
                e.persist();
                this.searchOrder(e);
              }}
              placeholder="Search Order"
              style={{ width: 200, marginLeft: 5 }}
              />
            <Select
              style={{ width: 200, marginLeft: 5 }}
              defaultValue="All"
              value={activeSource}
              onChange={(value) => this.handleSourceChange(value)}
            >
              <Option value='All' key={'All'}>All</Option>
              <Option value='Amazon' key={'Amazon'}>Amazon</Option>
              <Option value='Homedepot' key={'Homedepot'}>Homedepot</Option>
            </Select>
            { activeTab === 'All' ? 
              <div style={{display: 'flex', alignItems: 'center', marginLeft: '15px'}}>
                <Text key='1' style={{ marginRight: 20, fontWeight: '800', fontSize: '15px' }}>Upload Return Label Orders</Text>
                <Switch key='2' style={{ marginRight: 5 }} defaultChecked={uploadLabelSwitch} onChange={this.toggleCancelledOrders} />
              </div>
              : <></>
            }
            { activeTab === 'All' ? 
              <div style={{display: 'flex', alignItems: 'center', marginLeft: '15px'}}>
                <Text key='1' style={{ marginRight: 20, fontWeight: '800', fontSize: '15px' }}>Missing Orders</Text>
                <Switch key='2' style={{ marginRight: 5 }} onChange={this.toggleMissingOrders} />
              </div>
              : <></>
            }
          </Row>
          <Row>
            {activeTab === "Processed" ?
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
              </> : <></>
            }
          </Row>
        </div>
        { activeType === "Tab" ?
          <Tabs defaultActiveKey={activeTab} onChange={this.tabsCallback}>
            <TabPane tab={`All(${ uploadLabelSwitch ? total || 0 : counts.allOrders || 0})`} key="All">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab={`New(${counts.new || 0})`} key="New">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab={`In Queue(${counts.inQueue || 0})`} key="In Queue">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab={`Verify Match(VA)(${counts.verifyMatch || 0})`} key="Verify Match">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab={`Fulfilled(VA)(${counts.processed || 0})`} key="Processed">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab={`Shipped(${counts.shipped || 0})`} key="Shipped">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab={`Issue(VA)(${counts.issue || 0})`} key="Issue">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab={`Cancelled(${counts.cancelled || 0})`} key="Cancelled">
              {this.ordersGrid()}
            </TabPane>
            <TabPane tab={`Refunded(${counts.refunded || 0})`} key="Refunded">
              {this.ordersGrid()}
            </TabPane>
          </Tabs>
          :
          <div className="order-info-div">
            <KeyboardBackspaceIcon className="back-icon" onClick={this.showOrderItemTabs}/>
            {activeOrder &&
            <>
              <div className="order-item-boxes-wrapper">
                <div className="order-item-info-box">
                  <h1 className="order-item-info-box-heading">Customer Info</h1>
                  <br />
                  <div>
                    <h3 className="info-item-heading">Shipping Name</h3>
                    <p className="info-item-sub-heading">{activeOrder.order?.sourceOrderAddress?.name}</p>
                  </div>
                  <div>
                    <h3 className="info-item-heading">Email</h3>
                    <p className="info-item-sub-heading" >{activeOrder.order?.sourceOrderAddress?.email}</p>
                  </div>
                  <p className="info-item-sub-heading" ><b> Address Line 1: </b> {activeOrder.order?.sourceOrderAddress?.address1}</p>
                  <p className="info-item-sub-heading" ><b> Address Line 2: </b> {activeOrder.order?.sourceOrderAddress?.address2 || "---"}</p>
                  <p className="info-item-sub-heading" ><b> City: </b> {activeOrder.order?.sourceOrderAddress?.city}</p>
                  <p className="info-item-sub-heading" ><b> State: </b> {activeOrder.order?.sourceOrderAddress?.state}</p>
                  <p className="info-item-sub-heading" ><b> PostalCode: </b> {activeOrder.order?.sourceOrderAddress?.postalCode}</p>
                  <p className="info-item-sub-heading" ><b> Country: </b>{activeOrder.order?.sourceOrderAddress?.country}</p>
                  <p className="info-item-sub-heading" ><b> PhoneNo: </b>{activeOrder.order?.sourceOrderAddress?.phoneNo}</p>
                </div>
                <div className="order-item-info-box">
                  <h1 className="order-item-info-box-heading">Cost Details</h1>
                  <br />
                  <div className="order-item-info-flex-col">
                    <div>
                      <h3 className="info-item-heading">Price</h3>
                      <p className="info-item-sub-heading" >${activeOrder.price}</p>
                    </div>
                    <div>
                      <h3 className="info-item-heading">Qty</h3>
                      <p className="info-item-sub-heading" >{activeOrder.quantity}</p>
                    </div>
                    <div>
                      <h3 className="info-item-heading">Tax</h3>
                      <p className="info-item-sub-heading" >{activeOrder.tax}</p>
                    </div>
                    <div>
                      <h3 className="info-item-heading">Shipping</h3>
                      <p className="info-item-sub-heading" >{activeOrder.shipping}</p>
                    </div>
                    <div>
                      <h3 className="info-item-heading">Total</h3>
                      <p className="info-item-sub-heading">${round(activeOrder.price * activeOrder.quantity + activeOrder.tax + activeOrder.shipping, 2)}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="info-item-heading">Order Date</h3>
                    <p className="info-item-sub-heading" >{new Date(activeOrder.order?.orderDate).toDateString() || ""}</p>
                  </div>
                  <div>
                    <h3 className="info-item-heading">Expected Ship Date</h3>
                    <p className="info-item-sub-heading" >{new Date(activeOrder.order?.estimatedShipDate).toDateString()}</p>
                  </div>
                  <div>
                    <h3 className="info-item-heading">Expected Delivery date</h3>
                    <p className="info-item-sub-heading" >{new Date(activeOrder.order?.estimatedDeliveryDate).toDateString()}</p>
                  </div>
                  <div>
                    <h3 className="info-item-heading">Marketplace Status</h3>
                    <p className="info-item-sub-heading" >{activeOrder.status}</p>
                  </div>
                  <div>
                    <h3 className="info-item-heading">Refreshed At</h3>
                    <p className="info-item-sub-heading" >{new Date(activeOrder.statusDate).toDateString()}</p>
                  </div>
                </div>
                <div className="order-item-info-box">
                  <h1 className="order-item-info-box-heading">Order Status {" "}<span className="order-item-status-container">{activeOrder.aoStatus === 20 ? "Fulfiled By VA" : activeOrder.aoStatus === 18 ? "Fulfiled By AO" : "In Process"}</span></h1>
                  <br />
                  <div className="supplier-order-item-container">
                    <h3 className="info-item-heading">SKU</h3>
                    <p className="info-item-sub-heading" >{activeOrder.sku}</p>
                  </div>
                  <div className="supplier-order-item-container">
                    <h3 className="info-item-heading">Supplier OrderId</h3>
                    <p className="info-item-sub-heading" >{activeOrder.supplierOrder?.sourceOrderId || "-"}</p>
                  </div>
                  <div className="supplier-order-item-container">
                    <h3 className="info-item-heading">Qty</h3>
                    <p className="info-item-sub-heading" >{activeOrder.supplierOrder?.quantity || "-"}</p>
                  </div>
                  <div className="supplier-order-item-container">
                    <h3 className="info-item-heading">Cost</h3>
                    <p className="info-item-sub-heading" >{activeOrder.supplierOrder?.cost ? `$${round(activeOrder.supplierOrder?.cost, 2)}` : "-"}</p>
                  </div>
                  <div className="supplier-order-item-container">
                    <h3 className="info-item-heading">Total</h3>
                    <p className="info-item-sub-heading" >{activeOrder.supplierOrder?.orderTotal ? `$${round(activeOrder.supplierOrder?.orderTotal, 2)}` : "-"}</p>
                  </div>
                  <div className="supplier-order-item-container">
                    <h3 className="info-item-heading">Order Date</h3>
                    <p className="info-item-sub-heading" >{activeOrder.supplierOrder?.orderDate? new Date(activeOrder.supplierOrder?.orderDate).toDateString() : "-"}</p>
                  </div>
                </div>
              </div>
              {activeOrder.orderAttempts &&
                <div className="order-attempts-table">
                  <table style={{width: "100%"}}>
                      <tr className="order-attempts-table-header">
                        <th>Attempt Time</th>
                        <th>AO Status</th>
                        <th>Try Number</th>
                        <th>Error Message</th>
                        <th>Screenshots</th>
                      </tr>
                      {activeOrder.orderAttempts.map(item =>
                        <tr>
                          <td>{new Date(item.attemptTime).toDateString()}</td>
                          <td>{Object.keys(ORDER_ITEM_STATES).find(k=>ORDER_ITEM_STATES[k]===item.aoStatus)}</td>
                          <td>{item.tryNumber}</td>
                          <td>{item.errorMessage || "NULL"}</td>
                          <td><a href={item.attemptScreenshots} target="_blank">open</a></td>
                        </tr>
                      ) }
                    </table>
                </div>
              }
            </>
            }
          </div>
        }
        <Modal title="Tracking Info" visible={isTrackingInfoModalVisible} okText = "Ok" onOk={() => this.handleCancelTrackingInfo()} onCancel={() => this.handleCancelTrackingInfo()}>
          <Spin spinning={fetching}>
            { trackingInfoData?.tracking_number ?
              <>
                <p><b>Tracking Number: </b>{trackingInfoData?.tracking_number}</p>
                <p><b>Tracking Url: </b>{trackingInfoData?.tracking_url}</p>
              </>
              :
              <>
                <p style={{marginBottom: 0, fontSize: 20}}>Opps, we didn't find any tracking info against this order</p>
              </>
            }
          </Spin>
        </Modal>
        <Modal title="Order Address" visible={isOrderAddressModalVisible} okText = "Ok" onOk={() => this.handleCancelOrderAddress()} onCancel={() => this.handleCancelOrderAddress()}>
          <Spin spinning={fetching}>
            {orderAddressData?.status ?
              <>
                <p><b>Order Status: </b>{orderAddressData?.status}</p>
                {orderAddressData?.status !== "Cancelled" && 
                  <>
                    <div className="order-item-info-box2">
                  <h1 className="order-item-info-box-heading">Customer Info</h1>
                  <br />
                  <div>
                    <h3 className="info-item-heading">Shipping Name</h3>
                    <p className="info-item-sub-heading">{orderAddressData?.order?.warehouseId && orderAddressData?.order?.ssId ? `${orderAddressData?.order?.ssId}_${orderAddressData?.address?.name}` : orderAddressData?.address?.name}</p>
                  </div>
                    <p className="info-item-sub-heading" ><b> Address Line 1: </b> {orderAddressData?.order?.warehouse?.address1}</p>
                    <p className="info-item-sub-heading" ><b> Address Line 2: </b> {orderAddressData?.order?.warehouse?.address2 || "---"}</p>
                    <p className="info-item-sub-heading" ><b> City: </b> {orderAddressData?.order?.warehouse?.city}</p>
                    <p className="info-item-sub-heading" ><b> State: </b> {orderAddressData?.order?.warehouse?.state}</p>
                    <p className="info-item-sub-heading" ><b> PostalCode: </b> {orderAddressData?.order?.warehouse?.postalCode}</p>
                    <p className="info-item-sub-heading" ><b> Country: </b>{orderAddressData?.order?.warehouse?.country}</p>
                    <p className="info-item-sub-heading" ><b> PhoneNo: </b>{orderAddressData?.order?.warehouse?.phoneNo}</p>
                  </div>
                </>
              }
              </>
              :
              <>
                {!fetching &&
                  <p style={{marginBottom: 0, fontSize: 20}}>Opps, Something went wrong</p>
                }
              </>
            }
          </Spin>
        </Modal>
        <Modal title="Order Status" visible={isOrderStatusModalVisible} okText = "Ok" onOk={() => this.handleOkOrderStatusModal()} onCancel={() => this.handleCancelOrderStatusModal()}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div>
              <Text style={{ width: '100px' }}>Select Status:</Text>
              <Select defaultValue="None" value={orderStatus} style={{ width: 200 }} onChange={ (value) => this.handleOrderStatusChange(value)} >
                <Option value="None">None</Option>
                <Option value="Adjusted">Adjusted</Option>
                <Option value="Cancelled by walmart">Cancelled by walmart</Option>
                <Option value="Cannot be ordered">Cannot be ordered (CBO)</Option>
                <Option value="Out of stock">Out of stock (OOS)</Option>
                <Option value="Not yet ordered">Not yet ordered (NYO)</Option>
                <Option value="Not yet refunded">Not yet refunded (NYR)</Option>
              </Select>
            </div>
            <div>
              <Text style={{ width: '100px' }}>Enter Note:</Text>
              <Input 
              placeholder="Notes"
              style={{ width: 200 }}
              value={notes}
              onChange={(e) => {
                e.persist();
                this.handleNotesChange(e.target.value);
              }}
              />
            </div>
          </div>
        </Modal>
        <VAProcessingForm
         isVAModalVisible={isVAModalVisible}
         closeVAModal={this.closeVAModal}
         markCompleted={markCompleted}
         getOrders={getOrders}
         activeTab={activeTab}
         activeOrder={activeOrder}
         suppliers={suppliers}
        />
        <VerifyMatchForm
         isVerifyMatchVisible={isVerifyMatchVisible}
         fetching={fetching}
         closeVerifyModal={this.closeVerifyModal}
         handleVerifyMatch={this.handleVerifyMatch}
         markCompleted={markCompleted}
         infoData={infoData}
        />
        <LabelProcessingForm
          isLabelModalVisible={isLabelModalVisible}
          closeLabelModal={this.closeLabelModal}
          generateLabel={this.generateLabel}
          getOrders={getOrders}
          fetchShippingRates={fetchShippingRates}
          activeFulfillment={activeOrder}
          shippingRates={shippingRates}
          dimensions={dimensions}
          ratesLoading={ratesLoading}
          fetching={fetching}
          fetchDimensions={fetchDimensions}
        />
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
                    <DatePicker format='MM/MM/YYYY' allowClear={false} defaultValue={moment().utc()} disabledDate={(date) => date && date < moment().utc().startOf('day')} onChange={value => this.handleUserDeliveryChange(value, 'userDeliveryDate')} />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </div>
        </Modal>
      </div>
    );
  }
}

export default OrdersGrid;
