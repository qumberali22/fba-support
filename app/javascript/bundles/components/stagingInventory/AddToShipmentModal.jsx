import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Tag, Tooltip, Button, Icon, Input, Popconfirm } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import _ from 'lodash';

let selectedId = null;
export default class AddToShipmentModal extends Component {
  componentWillReceiveProps(nextProps) {
    const { makeAddedToExistingShipmentFalse, closeAddToShipmentModal, setShipmentSelectedId, getShipmentItems, getStagingInventory, openShipmentDrawer } = this.props;
    const { addToShipment } = nextProps;
    const { addedToExistingShipment } = addToShipment || {};

    if (addedToExistingShipment) {
      makeAddedToExistingShipmentFalse();
      closeAddToShipmentModal();
      setShipmentSelectedId({ id: selectedId });
      getShipmentItems({ id: selectedId });
      getStagingInventory();
      openShipmentDrawer();
    }
  }
  columnDefinitions = [
    {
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
      headerName: 'Location',
      width: 120,
      cellRenderer: ({ data }) => {
        const { locations } = data || {};
        if (!locations || !locations.length) {
          return 'N/A';
        }

        let location = ''
        locations.forEach(({ location_number }, index) => {
          location += location_number;
          if (index !== locations.length - 1) location += ', ';
        });

        return location
      }
    }, {
      headerName: 'Actions',
      pinned: 'right',
      width: 90,
      cellRendererFramework: ({ data }) => {
        const { id, are_cases_required, disabled_for_user } = data || {};
        const { selectedWorkOrder } = this.props;

        let tooltipText = 'Add To Shipment';
        if (disabled_for_user) {
          tooltipText = 'You can only modify shipments created at your warehouse.';
        } else if (are_cases_required) {
          tooltipText = 'Loose item is not allowed to add in case pack shipment.';
        }

        return (
          <div>
            <Tooltip title={tooltipText}>
              <Button
                disabled={disabled_for_user || are_cases_required}
                onClick={() => this.handleAddToExistingShipment({ id, data, selectedWorkOrder })}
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

  handleAddToExistingShipment = ({ id, data, selectedWorkOrder }) => {
    const { loose_box } = selectedWorkOrder || {};
    const { get2dModal } = this.props
    selectedId = id;
    const { addToExistingShipment, } = this.props;
    const { id: workOrderId } = selectedWorkOrder || {};

    addToExistingShipment({
      stageId: workOrderId,
      shipmentId: id
    }).then(({ work_order }) => {
      if (!loose_box) {
        get2dModal(work_order)
      }
    })
  }

  handleAddToNewShipment = () => {
    const { handleAddToNewShipmentModelOpen, closeAddToShipmentModal } = this.props;

    closeAddToShipmentModal();
    handleAddToNewShipmentModelOpen();
  }

  setKeywordFilter = _.debounce(function ({ target: { value } }) {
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
    const { addToShipment, closeAddToShipmentModal, setKeywordFilterForWorkingShipment, selectedWorkOrder } = this.props;
    const { isModalOpenAddToShipment, shipments, total, fetching } = addToShipment;
    const { vendoritem } = selectedWorkOrder || {};
    const { full_name } = vendoritem || {};
    return (
      <Modal
        width='60%'
        visible={isModalOpenAddToShipment}
        footer={null}
        destroyOnClose={true}
        onCancel={() => {
          closeAddToShipmentModal();
          setKeywordFilterForWorkingShipment({});
        }}>
        <div>
          <PageHeader
            style={{ height: '54px' }}
            title='Add to Shipment'
            subTitle={
              <span style={{ fontSize: '13px', color: 'gray' }}>
                <Icon type='user' /> {full_name}
              </span>
            }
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
              <Popconfirm
                title='Working Shipment already exist. Would you like to create a new Shipment?'
                placement='left'
                key={1}
                okText='Yes'
                disabled={!shipments || !shipments.length}
                cancelText='No'
                onConfirm={this.handleAddToNewShipment}>
                <Button
                  onClick={() =>
                    shipments && shipments.length
                      ? null
                      : this.handleAddToNewShipment()}
                  type="primary">
                  <Icon type="plus" />
                  <span> New Shipment</span>
                </Button>
              </Popconfirm>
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
                rowData={shipments}
                rowHeight={30}
                enableCellTextSelection={true}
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
