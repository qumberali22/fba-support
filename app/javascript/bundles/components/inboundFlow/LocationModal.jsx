import React, { Component } from 'react'
import { Modal, PageHeader, Spin } from 'antd';
import { AgGridReact } from 'ag-grid-react';

class LocationModal extends Component {
  columnDefinitions = [
    {
      headerName: '',
      field: '',
      menuTabs: [],
      pinned: true,
      width: 40,
      checkboxSelection: true,
      sortable: false,
    }, {
      headerName: 'Shipment ID',
      field: 'shipment_id',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'FNSKU',
      field: 'vendoritem.seller_sku.fnsku',
      width: 150,
      sortable: true,
    }, {
      headerName: 'Pack Count',
      field: 'vendoritem.packcount',
      width: 120,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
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
    const { isLocationModalOpen, fetching, onClose } = this.props;

    return (
      <Modal
        width='70%'
        visible={isLocationModalOpen}
        footer={null}
        onCancel={onClose}
        destroyOnClose={true}>
        <div>
          <PageHeader
            style={{ height: '54px' }}
            title='Shipment Locations'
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
