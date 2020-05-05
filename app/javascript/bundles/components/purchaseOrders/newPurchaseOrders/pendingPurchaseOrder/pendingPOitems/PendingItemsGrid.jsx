import React, { Component } from 'react'
import { PageHeader, Spin, Tooltip, Button, Tag, Popover, Popconfirm } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';

import CreateShipmentModel from './createNewShipment/CreateNewShipmentModal';
import AddPOToShipmentModal from './createNewShipment/AddPOToShipmentModal';

export default class AddToShipmentModal extends Component {
  state = {
    isCreateShipmentModalOpen: false,
    selectedNode: {},
    isModalOpenAddToShipment: false,
    addingMultipleItemsIntoShipment: false
  }

  columnDefinitions = [
    {
      headerName: 'Product',
      children: [
        {
          headerName: 'PO#',
          field: 'pending_po_index.po_code',
          width: 120,
          cellRenderer: ({ data, value }) => {
            const { po_name } = ((data && data.pendingPoIndex) || {});

            return (value || po_name || 'N/A');
          }
        }, {
          headerName: 'Title',
          field: 'vendoritem.seller_sku.item_name',
          width: 270,
          cellRendererFramework: ({ data, value }) => {
            const { vendoritem } = data || {};
            const { vendorasin, vendortitle } = vendoritem || {};
            const { small_image, name } = vendorasin || {};
            return (
              <div>
                <Popover
                  content={<img src={small_image ? small_image : '/assets/no-image.png'} />}
                  trigger='hover'
                  placement='left'>
                  <img
                    style={{
                      marginRight: '10px',
                      width: '30px',
                      height: '30px'
                    }}
                    src={small_image ? small_image : '/assets/no-image.png'}
                  />
                </Popover>
                <Tooltip
                  title={name || value || vendortitle}
                  placement='left'>
                  {name || value || vendortitle}
                </Tooltip>
              </div>
            );
          }
        }, {
          headerName: 'ASIN',
          field: 'vendoritem.asin',
          width: 110,
          cellRendererFramework: ({ value }) =>
            <a href={`https://www.amazon.com/gp/product/${value}`} target="_blank">{value}</a>
        }, {
          headerName: 'Vendor',
          field: 'vendoritem.vendor',
          width: 90,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Vendor SKU',
          field: 'vendoritem.vendorsku',
          width: 120,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'FNSKU',
          field: 'vendoritem.seller_sku.fnsku',
          width: 110,
          sortable: true
        }, {
          headerName: 'SKU Status',
          field: 'vendoritem.seller_sku.sku_status',
          width: 110,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Seller SKU',
          field: 'vendoritem.seller_sku.sku',
          width: 110,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }
      ]
    }, {
      headerName: 'Shipment',
      children: [
        {
          headerName: 'ID',
          field: 'inbound_shipment_item.inbound_shipment.shipment_id',
          width: 120,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Name',
          field: 'inbound_shipment_item.inbound_shipment.shipment_name',
          width: 150,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Dest',
          field: 'inbound_shipment_item.inbound_shipment.destination_fulfillment_center_id',
          width: 80,
          sortable: true,
          cellRendererFramework: ({ value }) =>
            value
              ? <a target='_blank' href={`https://www.google.com/search?q=${value}`}>{value}</a>
              : <div>N/A</div>
        }, {
          headerName: 'Status',
          field: 'inbound_shipment_item.inbound_shipment.status',
          width: 90,
          sortable: true,
          cellRendererFramework: ({ value }) =>
            value
              ? <Tag color='red'>{value}</Tag>
              : <div>N/A</div>
        }
      ]
    },
    {
      headerName: 'Quantity',
      children: [{
        headerName: 'Order',
        width: 100,
        field: 'order_quantity',
        cellRenderer: ({ value }) => (value || 'N/A')
      }, {
        headerName: 'In Shipment',
        width: 100,
        field: 'in_shipment_quantity'
      }, {
        headerName: 'Remaining',
        width: 100,
        field: 'quantity_available_for_shipment'
      }, {
        headerName: 'Case',
        width: 100,
        field: 'case_quantity',
        cellRenderer: ({ value }) => (value || 'N/A')
      }, {
        headerName: 'Bundle',
        width: 100,
        sortable: true,
        field: 'bundle_quantity',
        cellRenderer: ({ value }) => (value || 'N/A')
      }]
    },
    {
      headerName: 'No. of Boxes',
      width: 130,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { case_quantity, order_quantity } = data || {};

        if (case_quantity) {
          return (order_quantity || 1) / (case_quantity || 1)
        }

        return 'N/A';
      }
    },
    {
      headerName: 'In a Box',
      width: 100,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { case_quantity, bundle_quantity } = data || {};

        if (case_quantity) {
          return (case_quantity || 1) / (bundle_quantity || 1)
        }

        return 'N/A';
      }
    },
    {
      headerName: 'Total Units',
      field: 'order_quantity',
      width: 100
    },
    {
      headerName: 'Item NO',
      field: 'vendoritem_id',
      width: 100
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
      headerName: 'Actions',
      pinned: 'right',
      width: 100,
      cellRendererFramework: ({ node }) => {
        const { data } = node;
        const { id, quantity_available_for_shipment } = data || {};
        const { deleteGatedPo, getPoIndex, poItems } = this.props;
        const { pendingPoIndex } = poItems || {};
        const { id: poIndexId } = pendingPoIndex || {};
        return (
          <div>
            <Tooltip title='Create Shipment'>
              <Button
                disabled={!quantity_available_for_shipment}
                icon='car'
                onClick={() => this.setState({
                  isModalOpenAddToShipment: true,
                  selectedNode: node,
                  addingMultipleItemsIntoShipment: false
                })}
                style={{
                  width: 35,
                  marginRight: 5
                }}
                size='small'>
              </Button>
            </Tooltip>

            <Popconfirm
              placement="left"
              title="Do you want to Delete this Item?"
              onConfirm={() => {
                deleteGatedPo({ poId: id})
                  .then(({ isDeleted }) => {
                    if (!isDeleted) return;
                    getPoIndex({ poIndexId })
                  })
              }}
              okText='Delete'
              okButtonProps={{
                type: 'danger',
                style: {
                  backgroundColor: '#f5222d',
                  color: '#fff'
                }
              }}>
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
            </Popconfirm>
          </div>
        );
      }
    }
  ];

  handleCreatePlan = ({ node }) => {
    const { getShipplan, poItems } = this.props;
    const { pendingPoIndex } = poItems || {};
    const { inbound_shipments } = pendingPoIndex || {};

    const { data } = node;
    const { id } = data || {};

    getShipplan({ poId: id }).then(({ newPendingPo }) => {
      if (!newPendingPo) return;

      if (inbound_shipments && inbound_shipments.length) {
        return this.setState({ isModalOpenAddToShipment: true, selectedNode: node, addingMultipleItemsIntoShipment: false });
      }
      this.setState({ isCreateShipmentModalOpen: true, selectedNode: node, addingMultipleItemsIntoShipment: false });
    });
  }

  handleCloseCreateShipmentModal = () => {
    this.setState({ isCreateShipmentModalOpen: false });
  }

  handleOpenCreateShipmentModal = () => {
    this.setState({
      isCreateShipmentModalOpen: true,
      isModalOpenAddToShipment: false
    });
  }

  handleCloseCreateShipmentModal = () => {
    this.setState({ isCreateShipmentModalOpen: false });
  }

  handleCloseAddToShipmentModal = () => {
    this.setState({ isModalOpenAddToShipment: false });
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
    const { poItems, sendLabels, getLabelStatus } = this.props;
    const { pendingPos, fetching, pendingPoIndex, fetchingLabels, fetchingStatus, labelsStatus } = poItems || {};
    const { inbound_shipments, id } = pendingPoIndex || {};

    return (
      <div style={{ height: '100%' }}>
        <PageHeader
          title="Pending PO Items"
          extra={[
            <Tag
              key='1'
              style={{ marginRight: '0px' }}>
              <div style={{ maxWidth: '260px', textOverflow: 'ellipsis' }}>
                Labels Status:
                <b>{labelsStatus || 'N/A'}</b>
              </div>
            </Tag>,
            <Button
              key="2"
              disabled={!inbound_shipments || !inbound_shipments.length}
              shape='circle-outline'
              icon={ fetchingStatus ? 'loading' : 'sync' }
              size='small'
              onClick={() => getLabelStatus({ poIndexId: id })}
            />,
            <Button
              loading={fetchingLabels}
              disabled={!inbound_shipments || !inbound_shipments.length}
              key="3"
              size='small'
              onClick={() => sendLabels({ poIndexId: id })}
              type='primary'>
              Send Labels
            </Button>,
            <Button
              key="4"
              size='small'
              disabled={!inbound_shipments || !inbound_shipments.length}
              type='primary'
              onClick={() => this.setState({ isModalOpenAddToShipment: true, addingMultipleItemsIntoShipment: true })}
              style={{ marginRight: '-25px' }}>
              Add All remaining items to Shipment
            </Button>
          ]}
        />
        <Spin tip='Loading...' spinning={fetching} style={{ height: '100%' }}>
          <div className='ag-theme-balham' style={{ height: 'calc(100% - 60px)' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={pendingPos}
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
        />

        <AddPOToShipmentModal
          {...this.props}
          {...this.state}
          onClose={this.handleCloseAddToShipmentModal}
          openCreateShipmnetModal={this.handleOpenCreateShipmentModal}
        />
      </div>
    );
  }
}
