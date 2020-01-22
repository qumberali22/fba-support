import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Tooltip, Button, Icon, Tag } from 'antd';
import { AgGridReact } from 'ag-grid-react';

export default class AddToShipmentModal extends Component {
  columnDefinitions = [
    {
      headerName: 'User',
      field: 'vendoritem.full_name',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Shipment',
      field: 'workable.missing',
      width: 100,
      sortable: true,
    }, {
      headerName: 'Destination',
      field: 'workable.pending_po_index.po_name',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'SKU Count',
      field: 'vendoritem.vendorasin.name',
      width: 300,
      cellRenderer: ({ data, value }) => {
        const { vendoritem } = data || {};
        const { vendorasin } = vendoritem || {};
        const { small_image } = vendorasin || {};
        return `<img style='margin-right:10px' width='30px' height='30px' src='${small_image ? small_image : '/assets/no-image.png'}' />${value}`;
      }
    }, {
      headerName: 'Actions',
      pinned: 'right',
      width: 90,
      cellRendererFramework: ({ node, data }) => {
        return (
          <div>
            <Tooltip title='Add to Shipment'>
              <Button
                onClick={() => this.setState({ isModalOpen: true })}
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

  onSortChange = (params) => {
    const { setSortOptions, getStagingInventory } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getStagingInventory();
  }

  render() {
    const { isModalOpen, addToShipment, handleModalClose } = this.props;
    const { shipments, total, fetching } = addToShipment;
    return (
      <Modal
        width='60%'
        visible={isModalOpen}
        footer={null}
        onCancel={handleModalClose}
      >
        <div>
          <PageHeader
            style={{ height: '54px' }}
            title='Add to Shipment'
            extra={[
              <Button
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
                rowData={shipments}
                rowHeight={30}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                defaultColDef={this.defaultColDef}
                onSortChanged={this.onSortChange}
              />
            </div>
          </Spin>
        </div>
      </Modal>
    );
  }
}
