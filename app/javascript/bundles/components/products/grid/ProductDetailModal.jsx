import React, { Component } from 'react'
import { Modal, PageHeader, Spin } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import moment from 'moment';

export default class AddToShipmentModal extends Component {
  columnDefinitions = [
    {
      headerName: 'PO Name',
      field: 'po_name',
      width: 120,
      sortable: true,
    },
    {
      headerName: 'Received',
      field: 'received',
      width: 90
    },
    {
      headerName: 'Ordererd',
      field: 'ordererd',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Shipped',
      field: 'shipped',
      width: 140,
      sortable: true
    },
    {
      headerName: 'Reimbursed',
      field: 'reimbursed',
      width: 90
    },
    {
      headerName: 'Sold',
      field: 'sold',
      width: 90
    },
    {
      headerName: 'Expiry Date',
      feild: 'expiry_date',
      width: 100,
      cellRenderer: ({ value }) => value ? moment(value).format('LL') : 'N/A'
    },
    {
      headerName: 'Date',
      feild: 'Date',
      width: 100,
      cellRenderer: ({ value }) => value ? moment(value).format('LL') : 'N/A'
    }
  ];


  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  render() {
    const { isProductDetailModalOpen, onClose, details } = this.props;
    const { productDetails, fetching } = details || {};
    return (
      <Modal
        width='60%'
        visible={isProductDetailModalOpen}
        footer={null}
        onCancel={onClose}
        destroyOnClose={true}>
        <div>
          <PageHeader
            style={{ height: '54px' }}
            title='Product Details'
          />
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: 'calc(70vh - 54px)', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                rowData={productDetails}
                rowHeight={30}
                enableCellTextSelection={true}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                defaultColDef={this.defaultColDef}
              />
            </div>
          </Spin>
        </div>
      </Modal>
    );
  }
}
