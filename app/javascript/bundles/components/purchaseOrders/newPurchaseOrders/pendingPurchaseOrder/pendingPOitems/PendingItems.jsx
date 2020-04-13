import React, { Component } from 'react'
import { PageHeader, Spin, Tooltip, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';

export default class AddToShipmentModal extends Component {
  state = {
    isShipmentModalOpen: false,
    selectedPOItem: {}
  }

  columnDefinitions = [
    {
      headerName: 'Total Units Buy',
      field: 'order_quantity',
      width: 100
    },
    {
      headerName: 'Item NO',
      field: 'vendoritem_id',
      width: 100
    },
    {
      headerName: 'Product Name',
      field: 'vendoritem.vendortitle',
      width: 150
    },
    {
      headerName: 'ASIN',
      field: 'vendoritem.asin',
      width: 110,
      cellRendererFramework: ({ value }) =>
        <a href={`https://www.amazon.com/gp/product/${value}`} target="_blank">{value}</a>
    },
    {
      headerName: 'Unit Cost',
      field: 'cost',
      width: 100,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'SubTotal',
      width: 100,
      cellRenderer: ({ data }) => {
        const { cost, order_quantity } = data || {};
        return this.formatAmount(Number(cost) * Number(order_quantity))
      }
    },
    {
      headerName: 'UPC',
      field: 'vendoritem.upc',
      width: 120,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Total Case Buy',
      width: 130,
      cellRenderer: ({ data }) => {
        const { order_quantity, case_quantity } = data || {};
        return order_quantity / (case_quantity || 1);
      }
    },
    {
      headerName: 'Actions',
      pinned: 'right',
      width: 140,
      cellRendererFramework: ({ data }) => {
        const { id, inbound_shipment_item } = data || {};
        return (
          <div>
            <Tooltip title='Create Shipment'>
              <Button
                disabled={inbound_shipment_item}
                icon='car'
                onClick={() => this.handleCreatePlan({ data })}
                style={{
                  width: 35,
                  marginRight: 5
                }}
                size='small'>
              </Button>
            </Tooltip>

            <Tooltip title='Update Shipment'>
              <Button
                style={{
                  width: 35,
                  marginRight: 5
                }}
                size='small'
                icon='edit'
              />
            </Tooltip>

            <Tooltip title='Delete'>
              <Button
                type='danger'
                style={{
                  width: 35,
                  marginRight: 5
                }}
                icon='delete'
                size='small'
              />
            </Tooltip>
          </div>
        );
      }
    }
  ];

  handleCreatePlan = ({ data }) => {
    const { getShipplan, onOpenShipmentModal } = this.props;
    const { id } = data || {};

    getShipplan({ poId: id }).then(({ newPendingPo }) => {
      if (!newPendingPo) return;
      onOpenShipmentModal({ selectedPOItem: data });
    });
  }

  handleCloseCreateModal = () => {
    this.setState({ isShipmentModalOpen: false });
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

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  render() {
    const { createBulkShipment, pendingPoItem } = this.props;
    const { pending_pos } = pendingPoItem || {};
    const { fetching } = createBulkShipment || {};

    return (
      <div style={{ height: '100%' }}>
        <PageHeader title="Pending PO Items"/>
        <Spin tip='Loading...' spinning={fetching} style={{ height: '100px' }}>
          <div className='ag-theme-balham' style={{ height: 'calc(100% - 60px)' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={pending_pos}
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
    );
  }
}
