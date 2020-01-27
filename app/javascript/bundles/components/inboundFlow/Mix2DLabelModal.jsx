import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Tooltip, Button, Icon, Input } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { connect } from 'react-redux';

import * as actions from '../../actions/inboundFlow/shipment';

class Mix2DLabelModal extends Component {
  columnDefinitions = [
    {
      headerName: 'FNSKU',
      field: 'user_name',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Shipment',
      field: 'shipment_id',
      width: 150,
      sortable: true,
    }, {
      headerName: 'Destination',
      field: 'destination_fulfillment_center_id',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'SKU Count',
      field: 'sku_count',
      width: 150
    }, {
      headerName: 'Actions',
      pinned: 'right',
      width: 90,
      cellRendererFramework: ({ data }) => {
        const { shipment_id: shipmentId } = data || {};
        return (
          <div>
            <Tooltip title='Add to Shipment'>
              <Button
                onClick={() => this.handleAddToExistingShipment(shipmentId)}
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
    const { isMix2DModalOpen, closeMix2DModal, fetching, mix2DLabel } = this.props;
    const { looseItems } = mix2DLabel || {};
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
