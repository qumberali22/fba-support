import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Button, notification, Icon, Input } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { connect } from 'react-redux';

import * as actions from '../../actions/inboundFlow/shipment';

class UpdateQuantity extends Component {
  columnDefinitions = [
    {
      headerName: 'Shipment ID',
      field: 'shipment_id',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'KNSKU',
      field: 'vendoritem.vendoritem.seller_sku.fnsku',
      width: 150,
      sortable: true,
    }, {
      headerName: 'Box Quantity',
      field: 'box_qty',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Boxable Quantity',
      field: 'received_quantity',
      width: 150,
      cellRenderer: ({ data: { box_qty: boxQty, received_quantity: receivedQty } }) => receivedQty - boxQty
    }, {
      headerName: 'Quantity to be Boxed',
      width: 170,
      editable: true,
      valueGetter: ({ data: { box_qty: boxQty, received_quantity: receivedQty } }) => receivedQty - boxQty,
      valueSetter: this.updateBoxQty,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {value}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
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
    return (
      <div className='ag-theme-balham' style={{ height: 'calc(100vh - 265px)', padding: '10px' }}>
        <AgGridReact
          reactNext={true}
          onGridReady={this.gridReady}
          rowSelection='multiple'
          deltaRowDataMode={false}
          animateRows={true}
          columnDefs={this.columnDefinitions}
          rowHeight={30}
          pagination={false}
          suppressRowClickSelection={true}
          suppressPaginationPanel={true}
          suppressScrollOnNewData={true}
          defaultColDef={this.defaultColDef}
        />
      </div>
    );
  }
}

export default UpdateQuantity;
