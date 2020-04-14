import React, { Component } from 'react'
import { PageHeader, Spin, Tooltip, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';

import CreateShipmentModel from './createShipment/CreateShipmentModel';
import AddPOToShipmentModal from './createShipment/AddPOToShipmentModal';

export default class AddToShipmentModal extends Component {
  state = {
    isShipmentModalOpen: false,
    selectedNode: {},
    isModalOpenAddToShipment: false,
    addingMultipleItemsIntoShipment: false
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
      width: 150,
      ellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'ASIN',
      field: 'vendoritem.asin',
      width: 110,
      cellRendererFramework: ({ value }) =>
        value
          ? <a href={`https://www.amazon.com/gp/product/${value}`} target="_blank">{value}</a>
          : <div>N/A</div>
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
      cellRendererFramework: ({ node }) => {
        const { data } = node;
        const { inbound_shipment_item } = data || {};
        return (
          <div>
            <Tooltip title='Create Shipment'>
              <Button
                disabled={inbound_shipment_item}
                icon='car'
                onClick={() => this.handleCreatePlan({ node })}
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

  handleCreatePlan = ({ node }) => {
    const { getShipplan, pendingPoItem } = this.props;
    const { inbound_shipments } = pendingPoItem || {};

    const { data } = node;
    const { id } = data || {};

    getShipplan({ poId: id }).then(({ newPendingPo }) => {
      if (!newPendingPo) return;

      if (inbound_shipments && inbound_shipments.length) {
        return this.setState({ isModalOpenAddToShipment: true, selectedNode: node, addingMultipleItemsIntoShipment: false });
      }
      this.setState({ isShipmentModalOpen: true, selectedNode: node, addingMultipleItemsIntoShipment: false });
    });
  }

  handleCloseCreateShipmentModal = () => {
    this.setState({ isShipmentModalOpen: false });
  }

  handleOpenCreateShipmentModal = () => {
    debugger
    this.setState({
      isShipmentModalOpen: true
    },
      () => this.setState({ isModalOpenAddToShipment: false })
    );
  }

  handleCloseAddToShipmentModal = () => {
    this.setState({ isModalOpenAddToShipment: false });
  }

  handleOnCreateShipment = ({ pendingPo }) => {
    this.setState({ isShipmentModalOpen: false });

    const { selectedNode } = this.state;
    selectedNode.data = pendingPo;
    
    this.gridApi.redrawRows({
      rowNodes: [selectedNode]
    });
  }

  handleOnAddAsingleIntoExistingShipment = ({ pendingPo }) => {
    this.setState({ isModalOpenAddToShipment: false });

    const { selectedNode } = this.state;
    selectedNode.data = pendingPo;
    
    this.gridApi.redrawRows({
      rowNodes: [selectedNode]
    });
  }

  handleOnAddMultipleIntoExistingShipment = ({ pending_pos }) => {
    this.setState({ isModalOpenAddToShipment: false });

    pending_pos.forEach((pendingPo) => {
      debugger
      const { id } = pendingPo;
      const node = this.gridApi.getRowNode(id);
      node.data = pendingPo;

      this.gridApi.redrawRows({
        rowNodes: [node]
      });
    });
  }

  gridReady = (params) => {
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
        <PageHeader
          title="Pending PO Items"
          extra={[
            <Button
              key="1"
              type='primary'
              onClick={() => this.setState({ isModalOpenAddToShipment: true, addingMultipleItemsIntoShipment: true })}
              style={{ marginRight: '-25px' }}>
              Add Remaining PO to Shipment
            </Button>
          ]}
        />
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

        <CreateShipmentModel
          {...this.props}
          {...this.state}
          onClose={this.handleCloseCreateShipmentModal}
          onCreateShipment={this.handleOnCreateShipment}
        />

        <AddPOToShipmentModal
          {...this.props}
          {...this.state}
          onClose={this.handleCloseAddToShipmentModal}
          openCreateShipmnetModal={this.handleOpenCreateShipmentModal}
          onAddIntoSignle={this.handleOnAddAsingleIntoExistingShipment}
          onAddIntoMultiple={this.handleOnAddMultipleIntoExistingShipment}
        />
      </div>
    );
  }
}
