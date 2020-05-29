import React, { Component } from 'react'
import { Modal, Spin } from 'antd';
import { AgGridReact } from 'ag-grid-react';

export default class AddToShipmentModal extends Component {
  columnDefinitions = [
    {
      headerName: 'Seller SKU',
      field: 'seller_sku',
      width: 130,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'FNSKU',
      field: 'fnsku',
      width: 130,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 130,
      sortable: true,
      cellRendererFramework: ({ value }) =>
        value
          ? <a href={`https://www.amazon.com/gp/product/${value}`} target="_blank">{value}</a>
          : <div>N/A</div>
    }, {
      headerName: 'Bundles Shipped',
      field: 'quantity_shipped',
      width: 150,
      sortable: true
    }, {
      headerName: 'Date Expiry',
      field: 'expired_date',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    }
  ];

  handleRemoveItem = ({ id }) => {
    const { removeItemFromShiment, getShipmentItems, getStagingInventory, selectedShipmentId } = this.props;

    removeItemFromShiment({ id })
      .then(() => {
        getShipmentItems({ id: selectedShipmentId })
        getStagingInventory();
      });
  }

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
    const { isShipmentItemModalOpen, onClose, shipmentItems } = this.props;
    const { fetching, inboundShipmentItems } = shipmentItems || {};

    return (
      <Modal
        width={850}
        title='Shipment Items'
        footer={null}
        visible={isShipmentItemModalOpen}
        onCancel={onClose}>
        <div>
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: 'calc(100vh - 250px)' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                rowData={inboundShipmentItems}
                rowHeight={30}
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
