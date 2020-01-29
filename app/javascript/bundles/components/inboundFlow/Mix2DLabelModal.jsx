import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Button, notification, Icon, Input } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { connect } from 'react-redux';

import * as actions from '../../actions/inboundFlow/shipment';

class Mix2DLabelModal extends Component {
  columnDefinitions = [
    {
      headerName: 'Shipment ID',
      field: 'shipment_id',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'KNSKU',
      field: 'vendoritem.vendoritem.seller_sku.fnsku',
      width: 150,
      sortable: true,
    }, {
      headerName: 'Box Quantity',
      field: 'box_qty',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Boxable Quantity',
      field: 'received_quantity',
      width: 150,
      cellRenderer: ({ data: { box_qty: boxQty, received_quantity: receivedQty } }) => receivedQty - boxQty
    }, {
      headerName: 'Quantity to be Boxed',
      width: 170,
      editable: true,
      valueGetter: ({ data: { box_qty: boxQty, received_quantity: receivedQty } }) => receivedQty - boxQty,
      valueSetter: this.updateBoxQty,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {value}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      }
    }
  ];

  updateBoxQty = ({ newValue, oldValue, node, colDef, data }) => {
    debugger
    console.log('...................', { newValue, oldValue, node, colDef, data })
    if (newValue !== oldValue) {
      if (newValue && (!(isNaN(newValue))) && (!isEmpty(newValue)) && (!(newValue.trim() === ''))) {
        const cost = Number(newValue);
        if (cost >= 0) {
          const { field } = colDef;
          const { id } = data;
          const { updateListingsData } = this.props;
          nodeToBeUpdated = node;

          return newValue;
        } else {
          notification.warning({
            message: 'Please enter a valid cost!',
            duration: 3,
            top: 60
          });
          return false;
        }

      } else {
          notification.warning({
            message: 'Please enter a valid cost!',
            duration: 3,
            top: 60
          });
      }
    }

    return false;
  }

  handleAddToExistingShipment = (shipmentId) => {
    const { addToExistingShipment, selectedWorkOrderId, getStagingInventory, handleMix2DModalClose  } = this.props;

    addToExistingShipment({
      stageId: selectedWorkOrderId,
      shipmentId
    }).then(() => {
        handleMix2DModalClose();
        getStagingInventory();
      });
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
    const { isMix2DModalOpen, closeMix2DModal, mix2DLabel } = this.props;
    const { looseItems, fetching } = mix2DLabel || {};
    return (
      <Modal
        width='60%'
        visible={isMix2DModalOpen}
        footer={null}
        onCancel={closeMix2DModal}
      >
        <div>
          <PageHeader
            style={{ height: '54px' }}
            title='Mix 2D Label'
            extra={[
              <Input
                key='1'
                onChange={(e) => {
                  e.persist();
                }}
                placeholder="Search"
                style={{ width: '200px' }}
              />,
              <Button
                key='2'
                type="primary">
                <Icon type="barcode" />
                <span> Get Mix 2D Label</span>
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
                onCellEditingStopped={this.updateBoxQty}
                rowData={looseItems}
                columnDefs={this.columnDefinitions}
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

const mapStateToProps = ({ shipment }) => ({
  ...shipment
});

export default connect(mapStateToProps, actions)(Mix2DLabelModal);
