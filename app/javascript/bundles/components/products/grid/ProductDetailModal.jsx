import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Tag } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import moment from 'moment';

export default class AddToShipmentModal extends Component {
  columnDefinitions = [
    {
      headerName: 'Date',
      width: 120,
      cellRenderer: ({ data }) => data.date ? moment(data.date).format('LL') : 'N/A'
    },
    {
      headerName: 'PO Name',
      field: 'po_name',
      width: 120,
      sortable: true,
    },
    {
      headerName: 'Ordererd',
      field: 'ordererd',
      width: 100,
      sortable: true
    },
    {
      headerName: 'Received',
      field: 'received',
      width: 110
    },
    {
      headerName: 'Shipped',
      field: 'shipped',
      width: 100,
      sortable: true
    },
    {
      headerName: 'Reimbursed',
      field: 'reimbursed',
      width: 120,
      cellRenderer: ({ value }) => value || 0
    },
    {
      headerName: 'Sold',
      field: 'sold',
      width: 90
    },
    {
      headerName: 'Expiry Date',
      feild: 'expiry_date',
      width: 120,
      cellRenderer: ({ data }) => data.expiry_date ? moment(data.expiry_date).format('LL') : 'N/A'
    },
    {
      headerName: 'To be Expired in',
      width: 160,
      cellRenderer: ({ data }) => data.expiry_date ? moment(data.expiry_date).fromNow() : 'N/A'
    },
    {
      headerName: 'Status',
      width: 120,
      cellRendererFramework: ({ data }) => {
        const { sold, shipped } = data || {};
        if (sold == 0) return <Tag color='purple'>Pending</Tag>;
        if (sold && sold < shipped) return <Tag color='orange'>Patially Sold</Tag>;
        if (shipped == sold) return <Tag color='green'>Sold</Tag>;
        return <div>N/A</div>;
      }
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
            title='Workorder History'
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
