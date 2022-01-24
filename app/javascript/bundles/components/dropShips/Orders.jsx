import React, { Component, Fragment } from 'react';
import { Col, PageHeader, Pagination, Row, Spin, Button, notification, Input, Tooltip, Icon, DatePicker, Select, Statistic, Card } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import moment from 'moment';
import { round, extend } from 'lodash';

const { RangePicker } = DatePicker;
const { Option } = Select;

class Orders extends Component {

  state = {
    status: {}
  }

  componentDidMount() {
    const { getOrders, combinedStats } = this.props
    getOrders();
    combinedStats();
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    resizable: true
  }

  setRetailCost = (params) => {
    const { newValue, oldValue, data, node } = params;
    const { id } = data;
    const { resetPurchaseCost } = this.props;
    const intNewValue = parseFloat(newValue, 10);
    if (newValue !== oldValue) {
      if (!intNewValue) {
        notification.error({
          message: 'RETAILOR PURCHASE COST',
          description: "Please enter an invalid value",
          top: 65
        })
        return;
      }
      params.data.somethign = params.newValue;
      resetPurchaseCost(id, newValue).then((data) => {
        const { mws_order_item } = data.payload;
        node.data = mws_order_item;
        this.gridApi.redrawRows({
          rowNodes: [node]
        })
      })
    }
    return true;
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
    const { updateStatus, getOrders } = this.props;
    extend(this.state.status, { dropDownValue: value, mws_order_item_id: id })
    updateStatus(this.state.status).then(({ payload }) => {
      const { status } = payload || {};
      if (status) {
        getOrders()
      }

    })
  }

  creditCardHandler = (params) => {
    const { updateStatus, getOrders } = this.props;
    const { newValue, oldValue, data, node } = params;
    const { id } = data || {};
    if (newValue !== oldValue) {
      extend(this.state.status, { creditCardValue: newValue }, { mws_order_item_id: id })
      updateStatus(this.state.status).then(({ payload }) => {
        const { status } = payload || {};
        if (status) {
          getOrders()
        }

      })
    }
  }

  shipToAddress = ({ ship_city, ship_country, ship_postal_code, ship_state }) => {
    let addressStr = '';
    ship_city ? (addressStr = addressStr + `${ship_city},`) : addressStr;
    ship_state ? (addressStr = addressStr + `${ship_state} `) : addressStr;
    ship_postal_code ? (addressStr = addressStr + `${ship_postal_code},`) : addressStr;
    ship_country ? (addressStr = addressStr + `${ship_country}`) : addressStr;
    return addressStr;
  }

  columnDefinition = [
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
      width: 160,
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
      width: 140,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Updated At',
      field: 'updatedAt',
      cellRendererFramework: (params) => {
        const { data } = params;
        const { updatedAt } = data || {};
        return updatedAt ? moment(updatedAt).format('LL hh:mm:ss') : 'N/A'
      }
    },
    {
      headerName: 'Amazon Status',
      field: 'status',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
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
      headerName: 'Ship To',
      children: [{
        headerName: 'Name',
        field: 'order.sourceOrderAddress.name',
        width: 130,
        cellRendererFramework: ({data}) => {
          const { name } = data.order?.sourceOrderAddress || {};
          return (
            <div >
              {name || "N/A"}
            </div>
          )
        }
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
    },
    {
      headerName: 'User Status',
      field: 'user_status',
      pinned: 'right',
      width: 170,
      cellRendererFramework: ({ value, data }) => {
        const { id } = data || {}
        return value ? <Select defaultValue={value} style={{ width: '100%' }} onChange={(value) => this.handleDropDownChange(value, id)} size="small">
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
      headerName: 'Credit Card',
      field: 'credit_card',
      pinned: 'right',
      width: 170,
      editable: true,
      valueSetter: this.creditCardHandler,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {value ? value : 'N/A'}
            <Icon type="edit" style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '10px' }} />
          </div>
        )
      }
    },
    {
      headerName: 'Retailer Purchase Cost',
      field: 'retailer_purchase_cost',
      pinned: 'right',
      width: 100,
      editable: true,
      valueSetter: this.setRetailCost,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            {value ? value : 'N/A'}
          </div>
        )

      }
    }
  ]

  refreshGrid = () => {
    const { getOrders } = this.props
    getOrders();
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
    console.log("🚀 ~ file: Orders.jsx ~ line 326 ~ Orders ~ date", date)
    setPageNumber(1);
    setDateRange(date);
    getOrders()
  }

  render() {
    const { fetchingForOrders, orders, pagination, total_records, combined_stats, fetchingCombinedStats } = this.props;
    console.log("🚀 ~ file: Orders.jsx ~ line 333 ~ Orders ~ render ~ this.props", this.props)

    return (
      <Fragment>
        <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
          <div style={{ padding: '0 23px', marginBottom: '13px' }}>
            <Spin spinning={fetchingCombinedStats} tip="Loading ....." size="small">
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
                    <Statistic title="Total Profit" value={combined_stats.totalSales ? `$${combined_stats['totalSales']}` : 'N/A'} />
                  </Card>
                </Col>
                <Col span={6}>
                  <Card size="small">
                    <Statistic title="Total Sales" value={combined_stats.totalSales ? `$${combined_stats['totalSales']}` : 'N/A'} />
                  </Card>
                </Col>
              </Row>
            </Spin>
          </div>
          <PageHeader
            style={{ height: '54px' }}
            extra={[
              <RangePicker
                style={{ width: '200px', marginRight: '5px' }}
                format={'YYYY MM DD'}
                onChange={this.handleRangePicker}
                suffixIcon={
                  <Tooltip title="Purchase Date">
                    <Icon type="question-circle" />
                  </Tooltip>
                }
              />,
              <Select style={{ width: '150px', marginRight: 10 }} getPopupContainer={trigger => trigger.parentNode} placeholder="User Status" onChange={(value) => this.setUserStatus(value)} allowClear>
                <Option value="Ordered">Ordered</Option>
                <Option value="Refunded">Refunded</Option>
                <Option value="Cancelled">Cancelled</Option>
              </Select>,
              <Input
                key="3"
                placeholder="Search"
                style={{ width: '180px' }}
                suffix={
                  <Tooltip
                    title="Order ID/SKU/ASIN"
                  >
                    <Icon type="question-circle" />
                  </Tooltip>
                }
                onChange={(e) => {
                  e.persist();
                  this.inputChangeHandler(e)
                }}

              />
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
      </Fragment>
    );
  }
}

export default Orders;
