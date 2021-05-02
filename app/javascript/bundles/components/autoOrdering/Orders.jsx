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

const dummyData = [{
  id: 1, source_identifier: 'walmart', orderDate: '20-09-2020', destination_identifier: '7654321', source_price: 23, destination_price: 24, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: 'walmart', orderDate: '20-06-2020', destination_identifier: '7654321', source_price: 23, destination_price: 42, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: 'walmart', orderDate: '20-10-2020', destination_identifier: '7654321', source_price: 23, destination_price: 13, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: 'walmart', orderDate: '20-01-2021', destination_identifier: '7654321', source_price: 23, destination_price: 21, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: 'walmart', orderDate: '20-04-2021', destination_identifier: '7654321', source_price: 23, destination_price: 31, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: 'walmart', orderDate: '20-07-2020', destination_identifier: '7654321', source_price: 23, destination_price: 5, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: 'walmart', orderDate: '20-09-2020', destination_identifier: '7654321', source_price: 23, destination_price: 14, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: 'walmart', orderDate: '20-04-2021', destination_identifier: '7654321', source_price: 23, destination_price: 9, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: 'walmart', orderDate: '20-05-2020', destination_identifier: '7654321', source_price: 23, destination_price: 4, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}];

// class Orders extends React.Component {
//   render() {
//     return (
//       <div>I am in ORDERS.</div>
//     );
//   }
// }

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
      headerName: 'Id',
      field: 'id',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Marketplace OrderId',
      field: 'marketplaceOrderId',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Marketplace Customer Order Id',
      field: 'marketplaceCustomerOrderId',
      width: 180,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Estimated Delivery Date',
      field: 'estimatedDeliveryDate',
      width: 180,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Expected Shipped Date',
      field: 'estimatedShipDate',
      width: 180,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Order Date',
      width: 180,
      field: 'orderDate',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Ship Node',
      field: 'shipNode',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }
  ]

  onPageSizeChange = (current, per_page) => {
    const { setPerPage, getDataForGrid, currentUser } = this.props;
    const { id } = currentUser || {};
    setPerPage(per_page);
    getDataForGrid(id);
  }

  onPageChange = (pageNumber) => {
    const { setPageNum, getDataForGrid, currentUser } = this.props;
    const { id } = currentUser || {};
    setPageNum(pageNumber);
    getDataForGrid(id)
  }

  refreshGrid = () => {
    const { getDataForGrid, currentUser, setPageNum } = this.props || {};
    const { id } = currentUser || {};
    setPageNum(1);
    // getDataForGrid(id)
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
        <div className="ag-theme-balham" style={{ height: 'calc(100% - 36px - 44px)', pading: '10px' }}>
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
