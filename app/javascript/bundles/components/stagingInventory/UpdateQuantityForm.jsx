import React, { Component } from 'react'
import { InputNumber } from 'antd';
import { AgGridReact } from 'ag-grid-react';

import response from './tempResponse';

class UpdateQuantity extends Component {
  state = {
    qtyToBeUpdated: 1
  }

  columnDefinitions = [
    {
      headerName: 'Shipment ID',
      field: 'work_order.inbound_shipment_item.inbound_shipment.shipment_id',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Destination',
      field: 'vendoritem.vendoritem.seller_sku.fnsku',
      width: 120,
      sortable: true,
    }, {
      colId: 'box_qty',
      headerName: 'Box Quantity',
      width: 120,
      cellRendererFramework: ({ data }) => {
        const { work_order } = data || {};
        const { work_order_detail, id, inbound_shipment_item, case_qty } = work_order || {};
        const { total_received_quantity, total_in_shipment_quantity } = work_order_detail || {};
        const { quantity_shipped } = inbound_shipment_item || {};

        const workingQty = total_received_quantity - total_in_shipment_quantity; 
        return (
          <InputNumber  
            size='small'
            defaultValue={quantity_shipped / case_qty}
            min={1}
            max={workingQty / case_qty}
            onPressEnter={this.handleUpdateQty}
            style={{
              width: '116px',
              marginLeft: '-10px',
              marginTop: '1px'
            }}
          />
        );
      }
    }, {
      colId: 'case_qty',
      headerName: 'Case Quantity',
      field: 'work_order.case_qty',
      width: 130
    }, {
      colId: 'loose_qty',
      headerName: 'Quantity',
      width: 100,
      cellRendererFramework: ({ data }) => {
        const { work_order } = data || {};
        const { work_order_detail, inbound_shipment_item } = work_order || {};
        const { total_received_quantity, total_in_shipment_quantity } = work_order_detail || {};
        const { quantity_shipped } = inbound_shipment_item || {};
        return (
          <InputNumber
            size='small'
            defaultValue={quantity_shipped}
            min={1}
            max={total_received_quantity - total_in_shipment_quantity}
            style={{
              width: '96px',
              marginLeft: '-10px',
              marginTop: '1px'

            }}
          />
        );
      }
    }
  ];

  handleUpdateQty = ({ value, caseQty, shipmentId, stageId }) => {
    const { isCasePack } =  this.props;
    const isValid = value && parseInt(value) != 'NaN';

    if (!isValid) {

    }

    let qty = parseInt(value);
    if (isCasePack) {
      if (qty > value / caseQty) {

      }
      qty = qty * case_qty;
    }


  }

  gridReady = (params) => {
    const { isCasePack } = this.props;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;

    [
      { id: 'box_qty', value: isCasePack },
      { id: 'case_qty', value: isCasePack },
      { id: 'loose_qty', value: !isCasePack }
    ]
      .forEach(({id, value }) => 
        this.columnApi.setColumnVisible(id, value));
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }


  render() {
    const { createNewShipment } = this.props;
    const { workOrders = [] } = createNewShipment || {};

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
          rowData={response}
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
