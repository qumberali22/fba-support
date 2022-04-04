import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Tag, Tooltip, Button, Icon, Input, Popconfirm } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import _ from 'lodash';

export default class AddToShipmentModal extends Component {
  columnDefinitions = [
    {
      headerName: 'User',
      field: 'user_name',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Shipment',
      field: 'shipment_id',
      width: 120,
      sortable: true,
    }, {
      headerName: 'Destination',
      field: 'destination_fulfillment_center_id',
      width: 90,
      cellRendererFramework: ({ value }) =>
        <a target='_blank' href={`https://www.google.com/search?q=${value}`}>{value}</a>
    }, {
      headerName: 'Shipment Name',
      field: 'shipment_name',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Shipment Status',
      field: 'status',
      width: 140,
      sortable: true,
      cellRendererFramework: ({ value }) => <Tag color='red'>{value}</Tag> || 'N/A'
    }, {
      headerName: `SKU's`,
      field: 'sku_count',
      width: 90
    }, {
      headerName: 'Actions',
      pinned: 'right',
      width: 90,
      cellRendererFramework: ({ data }) => {
        const { id } = data || {};
        const { addingMultipleItemsIntoShipment } = this.props;
        return (
          <div>
            <Tooltip title='Add to Shipment'>
              <Button
                onClick={() => this.handleAddToExistingShipment({ id })}
                style={{ width: 35, marginRight: 5 }}
                size='small'>
                <Icon type='car' />
              </Button>
            </Tooltip>
          </div>
        );
      }
    }
  ];

  handleAddToExistingShipment = ({ id }) => {
    const { addingMultipleItemsIntoShipment } = this.props;
    addingMultipleItemsIntoShipment
      ? this.handleAddMultipleIntoExistingShipment({ id })
      : this.handleAddSingleIntoExistingShipment({ id })
  }

  handleAddSingleIntoExistingShipment = ({ id }) => {
    const { selectedNode, addToExistingShipment, onClose, poItems, getPoIndex } = this.props;

    const { pendingPoIndex } = poItems || {};
    const { id: poIndexId } = pendingPoIndex || {};
  
    const { data } = selectedNode || {};
    const { id: poItemId } = data || {};

    addToExistingShipment({ poItemId, shipmentId: id })
      .then(({ isAddedIntoShipment }) => {
        if (!isAddedIntoShipment) return;

        onClose();
        getPoIndex({ poIndexId });
      });
  }

  handleAddMultipleIntoExistingShipment = ({ id }) => {
    const { poItems, addRemainingToShipment, onClose, getPoIndex, handlePostGetPoIndex } = this.props;
    const { pendingPoIndex } = poItems || {};
    const { id: poIndexId } = pendingPoIndex || {};

    addRemainingToShipment({ poIndexId, shipmentId: id })
      .then(({ isAddedIntoShipment }) => {
        if (!isAddedIntoShipment) return;

        onClose();
        getPoIndex({ poIndexId })
          .then(() => handlePostGetPoIndex());
      });
  }

  handleCreateNewShipment = () => {
    const { openCreateShipmnetModal } = this.props;
    openCreateShipmnetModal();
  }

  setKeywordFilter = _.debounce(function ({ target: { value }}) {
    const { setKeywordFilterForWorkingShipment, getShipmentsForWorkOrder, selectedWorkOrder } = this.props;
    const { id } = selectedWorkOrder || {};

    setKeywordFilterForWorkingShipment({ keyword: value });
    getShipmentsForWorkOrder({ stageId: id });
  }, 500)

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
    const { onClose, isModalOpenAddToShipment, addIntoExistingShipment, addingMultipleItemsIntoShipment, poItems } = this.props;
    const { pendingPoIndex } = poItems || {};
    const { inbound_shipments } = pendingPoIndex || {};

    const { fetching } = addIntoExistingShipment || {};
    return (
      <Modal
        width='60%'
        visible={isModalOpenAddToShipment}
        footer={null}
        destroyOnClose={true}
        onCancel={onClose}>
        <div>
          <PageHeader
            style={{ height: '54px' }}
            title='Add to Shipment'
            extra={[
              <Input
                key='2'
                onChange={(e) => {
                  e.persist();
                  this.setKeywordFilter(e);
                }}
                placeholder="Search by Shipment ID"
                style={{ width: '200px' }}
              />,
              <Button
                key={1}
                hidden={addingMultipleItemsIntoShipment}
                onClick={this.handleCreateNewShipment}
                type="primary">
                <Icon type="plus" />
                <span> New Shipment</span>
              </Button>
            ]}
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
                rowData={inbound_shipments}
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
