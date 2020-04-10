import React, { Component } from 'react'
import { Drawer, Spin, Tooltip, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';

import CreateShipmentModel from './createShipment/CreateShipmentModel';
export default class AddToShipmentModal extends Component {
  state = {
    isShipmentModalOpen: false,
    selectedPOItem: {}
  }

  columnDefinitions = [
    {
      headerName: 'Total Units Buy',
      field: 'totalUnitBuy',
      width: 100
    },
    {
      headerName: 'Item NO',
      field: 'vendorItemId',
      width: 100
    },
    {
      headerName: 'Product Name',
      field: 'title',
      width: 150
    },
    {
      headerName: 'Unit Cost',
      field: 'cost',
      width: 100
    },
    {
      headerName: 'SubTotal',
      field: 'subTotal',
      width: 100
    },
    {
      headerName: 'Case UPC',
      field: 'caseUpc',
      width: 100
    },
    {
      headerName: 'Total Case Buy',
      field: 'totalCaseBuy',
      width: 130
    },
    {
      headerName: 'Item UPC',
      field: 'upc',
      width: 100
    },
    {
      headerName: 'Actions',
      pinned: 'right',
      width: 140,
      cellRendererFramework: ({ data }) => {
        const { id, inboundShipmentItem } = data || {};
        return (
          <div>
            <Tooltip title='Create Shipment'>
              <Button
                disabled={inboundShipmentItem}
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
    const { getShipplan } = this.props;
    const { id } = data || {};

    getShipplan({ poId: id }).then(({ newPendingPo }) => {
      if (!newPendingPo) return;

      this.setState({
        isShipmentModalOpen: true,
        selectedPOItem: data
      });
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
    const { createBulkShipment, isPendingItemsDrawerOpen, pendingPoItem, onClose } = this.props;
    const { pending_pos } = pendingPoItem || {};
    const { fetching } = createBulkShipment || {};

    let tableData = pending_pos && pending_pos.map(({order_quantity, case_quantity, vendoritem_id, vendoritem, cost, id, inbound_shipment_item}) => {
      const { vendortitle, upc } = vendoritem || {};
      return {
        id,
        cost: this.formatAmount(cost),
        vendorItemId: vendoritem_id,
        totalUnitBuy: order_quantity,
        title: vendortitle || 'N/A',
        caseUpc: 'N/A',
        subTotal: this.formatAmount(Number(cost) * Number(order_quantity)),
        totalCaseBuy: (order_quantity / (case_quantity || 1)),
        upc: upc || 'N/A',
        inboundShipmentItem: inbound_shipment_item
      };
    });
    return (
      <div>
        <Drawer
          width={850}
          title='Pending PO Items'
          visible={isPendingItemsDrawerOpen}
          onClose={onClose}
          style={{
            marginTop: '55px',
          }}>
          <div>
            <Spin tip='Loading...' spinning={fetching}>
              <div className='ag-theme-balham' style={{ height: 'calc(100vh - 158px' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  rowSelection='multiple'
                  deltaRowDataMode={false}
                  animateRows={true}
                  columnDefs={this.columnDefinitions}
                  rowData={tableData}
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
        </Drawer>

        <CreateShipmentModel
          {...this.props}
          {...this.state}
          onClose={this.handleCloseCreateModal}
        />
      </div>
    );
  }
}
