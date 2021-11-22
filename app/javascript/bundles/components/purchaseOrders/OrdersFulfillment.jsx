import React, { createRef } from 'react';
import { Input, Space } from 'antd';
import { Button, Select, message, Icon, Col, Row, Spin, Pagination, Tooltip, Modal, DatePicker, Tabs, Upload } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import moment from 'moment';
import LabelIcon from '@material-ui/icons/Label';
import CancelIcon from '@material-ui/icons/Cancel';
import AWS from "aws-sdk";
import LabelProcessingForm from './LabelProcessingForm';
import OrderItemsGrid from './OrderItems';

const { Option } = Select;
const { confirm } = Modal;
const { TabPane } = Tabs;
message.config({ top: 60 });
const { RangePicker } = DatePicker;
const url = new URL(window.location.href);
const tab = url.searchParams.get('tab');
class OrdersGrid extends React.Component {
  state = {
    activeFulfillment: null,
    isLabelModalVisible: false,
    isOrderItemsDrawerVisible: false,
    selectedOrder: null
  }
  uploadFileRef = createRef(null)
  componentDidMount() {
    const { getOrders, resetFilters, addToFilters } = this.props || {};
    resetFilters();
    const data = {
      field: "tab",
      operator: "equal",
      value: 'All'
    }
    addToFilters(data);
    getOrders();
  }
  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    resizable: true
  }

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

  uploadFile = (uploadedFile, id, params) => {
    Promise.all([
      this.getBase64(file)
    ]).then(([url, buffer]) => {

      const bufferToUploadonS3 = this.convertBase64toBuffer(buffer)
      const { preSignedUrl } = url || {};

      if (preSignedUrl) {
        uploadVendorInvoiceToS3({ url: preSignedUrl, buffer: bufferToUploadonS3 }).then((status) => {
          if (status) {
            saveUrlInDatabase(preSignedUrl, id).then((response) => {
              const { pending_po_index } = response || {};
              if (pending_po_index) {
                node.data = pending_po_index;
                this.gridApi.redrawRows({
                  rowNodes: [node],
                });
              }
            })
          }
        })
      }
    })
  };

  uploadFile = (event, id) => {
  console.log("🚀 ~ file: OrdersFulfillment.jsx ~ line 49 ~ OrdersGrid ~ id", id)
    const { updateOrderItem, getOrders } = this.props;
    const file = event.target.files[0];
    const s3Bucket = new AWS.S3({
      region: "us-west-2",
      accessKeyId: "AKIAJX3R3YWN6LGJMASQ",
      secretAccessKey: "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"
    });
    const params = {
      Key: file.name,
      Body: file,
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
          const imageUrl = `https://shipping-calculator-labels.s3.us-west-2.amazonaws.com/` + file.name;
          console.log("🚀 ~ file: OrdersFulfillment.jsx ~ line 73 ~ OrdersGrid ~ .send ~ imageUrl", imageUrl)
          updateOrderItem({id, labelUrl: imageUrl}).then(() => {
            getOrders();
          });
        }
      });
  };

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

  generateLabel = (data) => {
    const { getOrders, generateLabel: createLabel, updateOrderItem, markAsShipped } = this.props;
    createLabel(data).then(({ payload }) => {
      const { success } = payload;
      if (!success) {
        getOrders();
      } else {
        updateOrderItem(payload).then(({ payload: success }) => {
          if (success) {
            const { selectedDate, marketplaceOrderId: purchaseOrderId, userId } = data;
            const { postalCode } = data.warehouse;
            const { trackingId: trackingNumber, carrier } = payload;
            const trackingURL = `http://walmart.com/tracking/${carrier}?&type=MP&seller_id=${userId}&promise_date=${moment(selectedDate).format('L')}&dzip=${postalCode}&tracking_numbers=${trackingNumber}`
            const shipDateTime = new Date(selectedDate).getTime();
            markAsShipped({purchaseOrderId,carrier, methodCode: 'Standard', shipDateTime, trackingNumber, trackingURL}).then(() => {
              getOrders();
            })
          } else {
            getOrders();
          }
        });
      };
    });
  }

  voidLabel = (data) => {
    const { getOrders, deleteLabel, updateOrderItem } = this.props;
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
              updateOrderItem(payload).then(() => {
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
      width: 150,
      cellRendererFramework: (params) => {
        const { orderItems } = params.data;
        const data = orderItems.map(item => item.supplierOrder.source)
        return (
          <div >
            {data.join(",")}
          </div>
        )
      }
    }, {
      headerName: 'Source Order Id',
      field: 'marketplaceCustomerOrderId',
      width: 150,
      cellRendererFramework: (params) => {
        const { orderItems } = params.data;
        const data = orderItems.map(item => item.supplierOrder.sourceOrderId)
        return (
          <div>
            {data.join(",")}
          </div>
        )
      }
    }, {
      headerName: 'Quantity',
      field: 'orderItems.length',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Ship To',
      children: [{
        headerName: 'Name',
        field: 'sourceOrderAddress.name',
        width: 100,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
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
    }, {
      headerName: 'Tracking Id',
      width: 160,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { trackingId } = params.data;
        return (
          <div >
            {trackingId}
          </div>
        )
      }
    }, {
      headerName: 'Actions',
      width: 160,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const data = params.data;
        const { labelUrl, orderItems, id } = data;
        const isLabelEnable = orderItems.find( (item) => {
          if(item.status !== 'Cancelled') return true;
          else return false;
        })
        return (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-evenly" }}>
            <Tooltip title='Order Details'>
              <Button
                style={{ width: 35, marginRight: '15px',color: "green" }}
                icon="unordered-list"
                size='small'
                onClick={() => this.showOrderItemsDrawer(data)}
              >
              </Button>
            </Tooltip>
            <Tooltip title='Generate Label'>
              <Button
                style={{ width: 35, marginRight: '15px' }}
                size='small'
                onClick={() => this.showLabelModal(data)}
                disabled={!isLabelEnable}
              >
                {
                  labelUrl ? <Icon type="download" style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green", fontSize: '20px' }} /> : <LabelIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green" }} />
                }
              </Button>
            </Tooltip>
            <Tooltip title='Upload Label'>
              <input
                type="file"
                onChange={(e) => this.uploadFile(e, id)}
                ref={el => this.uploadFileRef = el}
                hidden
              />
              <Button
                style={{ width: 35, marginRight: '15px' }}
                size='small'
                onClick={() => this.uploadFileRef.click()}
                disabled={isLabelEnable }
              >
                <Icon type="upload" style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20, color: "green", fontSize: '20px' }} />
              </Button>
            </Tooltip>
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

  render() {
    const { getOrders, fetchShippingRates, fetchDimensions, updateDimensions } = this.props;
    const { shippingRates, ratesLoading, fetching, dimensions } = this.props.ordersFulfillment;
    const { activeFulfillment, isLabelModalVisible, isOrderItemsDrawerVisible, selectedOrder } = this.state;

    return (
      <div id='main-div-orders-fulfillment-upload' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <div className="ag-theme-balham" style={{ height: '50px', padding: '10px', display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Row>
            <Input
              suffix={
                <Tooltip title="Purchase Order Id / Customer Order Id / Source Order Id">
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
              style={{ width: 200, marginLeft: 5 }}
            />
          </Row>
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
        />
        <OrderItemsGrid
          isOrderItemsDrawerVisible= {isOrderItemsDrawerVisible}
          selectedOrder= {selectedOrder}
          closeOrderItemsDrawer={this.closeOrderItemsDrawer}
        />
      </div>
    );
  }
}

export default OrdersGrid;
