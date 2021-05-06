import React from 'react';
import XLSX from 'xlsx';
import downloadCsv from 'download-csv';
import { notification, Form, Button, Select, PageHeader, Upload, message, Icon, Col, Row, Spin, Pagination } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash'
import moment from 'moment';

import upload from '../../actions/utils/uploadJsonToS3';

const { Option } = Select;
message.config({ top: 60 });
class OrdersGrid extends React.Component {
  state = {
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: []
  }
  componentDidMount() {
    const { getOrders } = this.props || {};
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

    // createdAt: "2021-05-01T14:59:09.853Z"
    // estimatedDeliveryDate: "2021-05-03T19:00:00.000Z"
    // estimatedShipDate: "2021-04-29T03:00:00.000Z"
    // id: 1231
    // marketplaceCustomerOrderId: "abcdefghi"
    // marketplaceOrderId: "7148857116120"
    // orderDate: "2021-04-28T06:26:45.000Z"
    // shipNode: "SellerFulfilled"
    // updatedAt: "2021-05-01T14:59:09.853Z"
    // userId: 8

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
    const { setPerPage, getOrders, currentUser } = this.props;
    // setPerPage(per_page);
    getOrders();
  }

  onPageChange = (pageNumber) => {
    const { setPageNum, getOrders, currentUser } = this.props;
    // setPageNum(pageNumber);
    getOrders();
  }

  refreshGrid = () => {
    const { getOrders, currentUser, setPageNum } = this.props || {};
    // setPageNum(1);
    getOrders();
  }

  render() {
    const { form, currentUser, orders: redOrder } = this.props;
    const { pagination, total, orders } = redOrder;
    const { per_page, page_num } = pagination || {};
    const { id } = currentUser || {};
    // const { fileList, fileColumns } = this.state;
    // const { getFieldDecorator } = form;

    // const columnOptions = fileColumns?.map((column, index) => {
    //   return <Option value={column} key={index}>{column}</Option>;
    // });

    return (
      <div id='main-div-auto-ordering-upload' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <div className="ag-theme-balham" style={{ height: 'calc(100% - 23px)', pading: '10px' }}>
          <Spin style={{ height: '100%'}} tip="Loading ..." spinning={false}>
            <div style={{ height: '100%', margin: '0px 20px' }}>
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
