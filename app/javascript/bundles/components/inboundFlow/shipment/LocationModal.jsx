import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Button, Tooltip } from 'antd';
import { AgGridReact } from 'ag-grid-react';

import moment from 'moment';

class LocationModal extends Component {
  columnDefinitions = [
    {
      headerName: 'Location #',
      field: 'location_number',
      width: 110,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'shipment ID',
      field: 'shipment_id',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Shipmnet Name',
      field: 'shipment_name',
      width: 120,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Destination',
      field: 'shipment_destination',
      width: 120,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: `SKU's`,
      field: 'items_count',
      width: 120,
      sortable: true
    }, {
      headerName: 'User',
      field: 'user.full_name',
      width: 120,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Assigned At',
      width: 120,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { shipment_id, created_at } = data || {};
        return shipment_id ? moment(created_at).format('LL') : 'N/A'
      }
    }, {
      headerName: 'Actions',
      pinned: 'right',
      width: 85,
      sortable: false,
      cellRendererFramework: ({ data }) => {
        const { markAsShipped, showLocations } = this.props;
        const { inbound_shipment_id } = data || {};
        return (
          <div>
            <Tooltip title='Mark as Shipped'>
              <Button
                icon='check'
                onClick={() => {
                  markAsShipped({ id: inbound_shipment_id })
                    .then(() => showLocations({ availableLocationsOnly: false }))
                }}
                style={{ width: 35, marginRight: 5 }}
                size='small'>
              </Button>
            </Tooltip>
          </div>
        );
      }
    }
  ];

  handleClose = () => {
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

  render() {
    const { isLocationModalOpen, onClose, shipmentLocataions } = this.props;
    const { fetching, locations } = shipmentLocataions || {};
    return (
      <Modal
        width='70%'
        visible={isLocationModalOpen}
        title='Shipment Locations'
        footer={null}
        onCancel={onClose}
        destroyOnClose={true}>
        <div>
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: 'calc(70vh - 54px)', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowData={locations}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                rowHeight={30}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                onSelectionChanged={this.handleSelection}
                defaultColDef={this.defaultColDef}
              />
            </div>
          </Spin>
        </div>
      </Modal>
    );
  }
}

export default LocationModal;
