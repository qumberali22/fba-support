import React, { Component, Fragment } from 'react'
import { Input, notification, Spin, Descriptions, Button, Tooltip } from 'antd';
import { AgGridReact } from 'ag-grid-react';

import { wholeNumber } from '../../../../../../../../utils/regex'

let ordered;
let inShipped;
let working;
let totalMax = 0;
class UpdateQuantity extends Component {
  state = {
    qtyToBeUpdated: 1
  }

  columnDefinitions = [
    {
      headerName: 'Shipment ID',
      field: 'inbound_shipment.shipment_id',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Shipment Name',
      field: 'inbound_shipment.shipment_name',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Destination',
      field: 'inbound_shipment.destination_fulfillment_center_id',
      width: 120,
      cellRendererFramework: ({ value }) => <a target='_blank' href={`https://www.google.com/search?q=${value}`}>{value}</a>,
    }, {
      colId: 'loose_qty',
      headerName: 'Bundle(s)',
      width: 100,
      cellRendererFramework: ({ data }) => {
        const { id, quantity_shipped } = data || {};

        const max = working + quantity_shipped;
        let refvalue = null;
        return (
          <Input
            size='small'
            defaultValue={quantity_shipped}
            ref={(ref) => refvalue = ref}
            onPressEnter={({ target: { value } }) => this.handleUpdateQty({
              value,
              shipmentId: id,
              max
            })}
            style={{
              width: '96px',
              marginLeft: '-10px',
              marginTop: '1px'
            }}
            suffix={
              <Tooltip title='Update Quantity'>
                <Button
                  type='primary'
                  style={{ marginRight: '-11px' }}
                  size='small'
                  icon='edit'
                  onClick={() => this.handleUpdateQty({
                    value: refvalue.state.value,
                    shipmentId: id,
                    max
                  })}
                />
              </Tooltip>
            }
          />
        );
      }
    },
    {
      colId: 'noOfBoxes',
      headerName: 'No. of Boxes',
      width: 180,
      field: 'quantity_shipped',
      cellRendererFramework: ({ value, data }) => {
        const { id, quantity_in_case } = data || {};

        const workingQty = ordered - inShipped;
        const max = workingQty + (value / quantity_in_case);
        let refvalue = null;

        return (
          <Input
            size='small'
            defaultValue={Math.ceil(value / quantity_in_case)}
            ref={(ref) => refvalue = ref}
            onPressEnter={({ target: { value } }) => this.handleUpdateQty({
              value: value,
              shipmentId: id,
              quantity_in_case,
              max
            })}

            style={{
              width: '116px',
              marginLeft: '-10px',
              marginTop: '1px'
            }}
            suffix={
              <Tooltip title='Update Quantity'>
                <Button
                  type='primary'
                  style={{ marginRight: '-11px' }}
                  size='small'
                  icon='edit'
                  onClick={() => this.handleUpdateQty({
                    value: refvalue.state.value,
                    shipmentId: id,
                    quantity_in_case,
                    max
                  })}
                />
              </Tooltip>
            }
          />
        );
      }
    },
    {
      colId: 'bundlesInaBox',
      headerName: 'Bundles In Box',
      width: 230,
      cellRenderer: ({ data }) => {
        const { quantity_in_case } = data || {};
        return quantity_in_case ? quantity_in_case : 0
      }
    }
  ];

  handleUpdateQty = ({ value, shipmentId, max, quantity_in_case }) => {
    const { updateShipmentQty, createBulkShipment, poItems, getPoIndex, case_pack } = this.props;
    const { pendingPo } = createBulkShipment || {};
    const { id } = pendingPo || {};

    const { pendingPoIndex } = poItems || {}
    const { id: poIndexId } = pendingPoIndex || {};

    const isValid = value && !isNaN(value) && wholeNumber.test(value);

    if (!isValid) {
      return notification.error({
        message: 'UPDATE SHIPMENT QUANTITY',
        description: 'Please enter valid integer value.',
        top: 65
      });
    }

    let qty = parseInt(value);


    if (qty > max) {
      return notification.error({
        message: 'UPDATE SHIPMENT QUANTITY',
        description: `Quantity must be less then or equal to ${max}`,
        top: 65
      });
    }

    if (case_pack) {
      qty = qty * quantity_in_case;
    }

    updateShipmentQty({ poId: id, shipmentId, qty })
      .then(() => getPoIndex({ poIndexId }));
  }

  gridReady = (params) => {
    const { pendingPoItemsHash } = this.props
    this.gridApi = params.api;
    this.columnApi = params.columnApi;

    [
      { id: 'noOfBoxes', value: pendingPoItemsHash?.switchValue },
      { id: 'bundlesInaBox', value: pendingPoItemsHash?.switchValue },
      { id: 'loose_qty', value: !pendingPoItemsHash?.switchValue }
    ].forEach(({ id, value }) => {
      this.columnApi.setColumnVisible(id, value)

    })
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }


  render() {
    const { createBulkShipment, case_pack } = this.props;
    const { pendingPo, fetching } = createBulkShipment || {};
    const { inbound_shipment_items, quantity_available_for_shipment, in_shipment_quantity, bundle_quantity, order_quantity, case_quantity } = pendingPo || {};

    ordered = case_pack ? (order_quantity / case_quantity) : order_quantity / bundle_quantity;
    inShipped = case_pack ? (in_shipment_quantity / (case_quantity / bundle_quantity)) : in_shipment_quantity;
    working = case_pack ? ((order_quantity / case_quantity) - (in_shipment_quantity / (case_quantity / bundle_quantity))) : quantity_available_for_shipment;

    const descriptionItems = [
      { title: 'Total Purchase', value: ordered },
      { title: 'Total In Shipment', value: inShipped },
      { title: 'Total Working', value: working }
    ]
      .map(({ title, value }, key) => {
        if (case_pack) title += " Box";
        return <Descriptions.Item key={key} label={title}>{value}</Descriptions.Item>
      });
    return (
      <Fragment>
        <Descriptions>{descriptionItems}</Descriptions>
        <Spin spinning={fetching} tip="Loading...">
          <div className='ag-theme-balham' style={{ height: 'calc(100vh - 356px)' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowHeight={30}
              rowData={inbound_shipment_items}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              defaultColDef={this.defaultColDef}
            />
          </div>
        </Spin>
      </Fragment>
    );
  }
}

export default UpdateQuantity;
