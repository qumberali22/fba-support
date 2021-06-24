import React from 'react';
import XLSX from 'xlsx';
import { Input, Space } from 'antd';
import downloadCsv from 'download-csv';
import { notification, Form, Button, Select, PageHeader, Upload, message, Icon, Col, Row, Spin, Pagination } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round, invert } from 'lodash'
import moment from 'moment';
import { ORDER_ITEM_STATES } from '../../constants/aoStatus'
import upload from '../../actions/utils/uploadJsonToS3';
const { Option } = Select;
message.config({ top: 60 });
class OrdersGrid extends React.Component {
  state = {
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: [],
  }
  componentDidMount() {
    const { getOrders, resetFilters } = this.props || {};
    resetFilters();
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
  changeAoStatus = (value) => {
    const { getOrders, addToFilters } = this.props || {};
    const aoStatus = ORDER_ITEM_STATES[value];
    const data = {
      field: "aoStatus",
      operator: "equal",
      value: aoStatus
    }
    addToFilters(data);
    getOrders();
  }
  resetFilters = () => {
    const { resetFilters, getOrders } = this.props || {};
    resetFilters();
    getOrders();
  }
  render() {
    const { form, currentUser, orders: redOrder } = this.props;
    const { pagination, total, orders, filters } = redOrder;
    // const aoStatusFilter = filters?.find(item => item.field === "aoStatus");
    // const aoStatus = invert(ORDER_ITEM_STATES)[aoStatusFilter?.value];
    // const searchTextFilter = filters?.find(item => item.field === "searchText");
    const { per_page, page_num } = pagination || {};
    const { id } = currentUser || {};
    const orderStatus = Object.keys(ORDER_ITEM_STATES);
    return (
      <div id='main-div-auto-ordering-upload' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <div className="ag-theme-balham" style={{ height: '50px', padding: '10px', display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Row>
            <Select placeholder="select status" className="filter-ao-status" onChange={this.changeAoStatus}>
              { orderStatus.map((item) => <Option value={item}>{item}</Option>) }
            </Select>
          </Row>
          <Row>
            <Input
              key="2"
              onChange={(e) => {
                e.persist();
                this.searchOrder(e);
              }}
              placeholder="Search Order by Title"
              style={{ width: 200, marginRight: "5px" }}
            />
            {/* <Button
              onClick={this.resetFilters}
              key="2"
              type="primary"
              icon="reload"
            > Reset</Button> */}
          </Row>
        </div>
        <div className="ag-theme-balham" style={{ height: 'calc(100% - 75px)', padding: '10px', paddingTop: 0 }}>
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
      </div>
    );
  }
}

export default OrdersGrid;
