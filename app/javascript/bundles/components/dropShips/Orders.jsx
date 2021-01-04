import React, { Component } from 'react';
import { Col, PageHeader, Pagination, Row, Spin, Button, notification, Input, Tooltip, Icon } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import moment from 'moment';
import { round } from 'lodash';

class Orders extends Component {

  componentDidMount() {
    const { getOrders } = this.props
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

  columnDefinition = [
    {
      headerName: 'Order Id',
      field: 'id',
      width: 170,
      cellRendererFramework: (params) => {
        const { data } = params;
        const { mws_order } = data;
        const { amazon_order_id } = mws_order;
        if (amazon_order_id) {
          return <div>{amazon_order_id}</div>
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
      field: 'item_price',
      width: 140,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Purchase Date',
      field: 'purchase_date',
      cellRendererFramework: (params) => {
        const { data } = params;
        const { mws_order } = data;
        const { purchase_date } = mws_order;
        if (purchase_date) {
          return <div>{moment(purchase_date).format('LL hh:mm:ss')}</div>
        }
        return <div>N/A</div>
      }
    },
    {
      headerName: 'Updated At',
      field: 'updated_at',
      cellRendererFramework: (params) => {
        const { data } = params;
        const { mws_order } = data;
        const { updated_at } = mws_order;
        if (updated_at) {
          return <div>{moment(updated_at).format('LL hh:mm:ss')}</div>
        }
        return <div>N/A</div>
      }
    },
    {
      headerName: 'Retailer Purchase Cost',
      pinned: 'right',
      field: 'retailer_purchase_cost',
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


  render() {
    const { fetchingForOrders, orders, pagination, total_records } = this.props;

    return (
      <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title="Orders"
          extra={[
            <Input
              key="1"
              placeholder="Search"
              style={{ width: '200px' }}
              suffix={
                <Tooltip
                  title="Order ID/SKU/ASIN/Title"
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
        <div id="mainDivForDropShipsOrdersGrid" style={{ height: 'calc(100% - 54px - 23px)' }}>
          <Spin tip="Lodaing ....." spinning={fetchingForOrders} size="large">
            <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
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
        <div style={{ marginBottom: '3px', height: '23px' }}>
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
    );
  }
}

export default Orders;