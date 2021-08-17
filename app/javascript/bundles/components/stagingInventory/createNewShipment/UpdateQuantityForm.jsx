import React, { Component, Fragment } from 'react'
import { Input, notification, Spin, Descriptions, Button, Tooltip } from 'antd';
import { AgGridReact } from 'ag-grid-react';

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
      headerName: 'Shipment Name',
      field: 'work_order.inbound_shipment_item.inbound_shipment.shipment_name',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Destination',
      field: 'work_order.inbound_shipment_item.inbound_shipment.destination_fulfillment_center_id',
      width: 120,
      cellRendererFramework: ({ value }) => <a target='_blank' href={`https://www.google.com/search?q=${value}`}>{value}</a>,
    }, {
      colId: 'box_qty',
      headerName: 'No. of Boxes',
      width: 120,
      cellRendererFramework: ({ data }) => {
        const { work_order } = data || {};
        const { work_order_detail, id, inbound_shipment_item, case_qty } = work_order || {};
        const { total_received_quantity, total_in_shipment_quantity } = work_order_detail || {};
        const { quantity_shipped, id: shipmentId } = inbound_shipment_item || {};

        const workingQty = total_received_quantity - total_in_shipment_quantity;
        const max = (workingQty + quantity_shipped) / case_qty;
        let refvalue = null;
        return (
          <Input
            size='small'
            defaultValue={quantity_shipped / case_qty}
            ref={(ref) => refvalue = ref}
            onPressEnter={() => this.handleUpdateQty({
              value: refvalue.state.value,
              caseQty: case_qty,
              stageId: id,
              shipmentId,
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
                    caseQty: case_qty,
                    stageId: id,
                    shipmentId,
                    max
                  })}
                />
              </Tooltip>
            }
          />
        );
      }
    }, {
      colId: 'case_qty',
      headerName: 'Bundle(s) in a Box',
      field: 'work_order.case_qty',
      width: 130
    }, {
      colId: 'loose_qty',
      headerName: 'Bundle(s)',
      width: 100,
      cellRendererFramework: ({ data }) => {
        const { work_order } = data || {};
        const { work_order_detail, inbound_shipment_item, id } = work_order || {};
        const { total_received_quantity, total_in_shipment_quantity } = work_order_detail || {};
        const { quantity_shipped, id: shipmentId } = inbound_shipment_item || {};

        const workingQty = total_received_quantity - total_in_shipment_quantity;
        const max = workingQty + quantity_shipped;
        let refvalue = null;
        return (
          <Input
            size='small'
            defaultValue={quantity_shipped}
            ref={(ref) => refvalue = ref}
            onPressEnter={({ target: { value } }) => this.handleUpdateQty({
              value,
              stageId: id,
              shipmentId,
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
                    stageId: id,
                    shipmentId,
                    max
                  })}
                />
              </Tooltip>
            }
          />
        );
      }
    }
  ];

  handleUpdateQty = ({ value, caseQty, shipmentId, stageId, max }) => {
    const { isCasePack, updateQty, getStagingInventory } = this.props;
    const isValid = value && !isNaN(value);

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

    if (isCasePack) {
      qty = qty * caseQty;
    }

    updateQty({ stageId, shipmentItemsId: shipmentId, qty })
      .then(() => getStagingInventory());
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
      .forEach(({ id, value }) =>
        this.columnApi.setColumnVisible(id, value));
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }


  render() {
    const { createNewShipment, isCasePack, pendingPoItemsHash } = this.props;
    const { workOrders = [], updatingQty } = createNewShipment || {};

    const { work_order } = workOrders[0] || {};
    const { work_order_detail, case_qty } = work_order || {};
    const { total_received_quantity, total_in_shipment_quantity } = work_order_detail || {};

    const caseQty = isCasePack ? case_qty : 1;
    const received = total_received_quantity / caseQty;
    const inShipped = total_in_shipment_quantity / caseQty;
    const working = received - inShipped;

    const descriptionItems = [
      { title: 'Total Received', value: received },
      { title: 'Total In Shipment', value: inShipped },
      { title: 'Total Working', value: working },
    ]
      .map(({ title, value }, key) => {
        if (isCasePack) title += " Box";
        return <Descriptions.Item key={key} label={title}>{value}</Descriptions.Item>
      })
    return (
      <Fragment>
        <Descriptions>{descriptionItems}</Descriptions>
        <Spin spinning={updatingQty} tip="Loading...">
          <div className='ag-theme-balham' style={{ height: 'calc(100vh - 356px)' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowHeight={30}
              enableCellTextSelection={true}
              rowData={workOrders}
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
