import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Button, notification, Icon, InputNumber, Input } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { connect } from 'react-redux';

import * as actions from '../../actions/inboundFlow/shipment';

class Mix2DLabelModal extends Component {
  state = {
    boxesToBeUpdated: [],
    selectedRows: []
  }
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
      width: 150,
      cellRenderer: ({ data: { box_qty: boxQty, received_quantity: receivedQty } }) => (receivedQty - boxQty)
    }, {
      headerName: 'Quantity to be Boxed',
      width: 170,
      cellRendererFramework: ({ data }) => {
        const {
          id,
          box_qty: boxQty,
          received_quantity: receivedQty,
          shipment_id,
          vendoritem
        } = data || {};

        const { asin } = vendoritem || {};
        return (
          <div>
            <InputNumber
              style={{
                width: '166px',
                marginLeft: '-10px',
                marginTop: '1px'
              }}
              onChange={(qty) => this.handleChange({
                name,
                shipment_id,
                asin,
                id,
                qty
              })}
              size='small'
              min={1}
              max={receivedQty - boxQty}
              defaultValue={receivedQty - boxQty}
            />
          </div>
        );
      }
    }
  ];

  handleChange = ({ shipment_id, asin, id: stageId, qty }) => {
    const { boxesToBeUpdated } = this.state;
    const boxToBeUpdated = boxesToBeUpdated.find(({ id }) => id === stageId);
    const quantity_to_be_boxed = qty ? qty : 1

    if (boxToBeUpdated) {
      boxToBeUpdated.quantity_to_be_boxed = quantity_to_be_boxed;
    } else {
      boxesToBeUpdated.push({
        shipment_id,
        asin,
        id: stageId,
        quantity_to_be_boxed
      });
    }

    this.setState({ boxesToBeUpdated });
  }

  handleClose = () => {
    const { closeMix2DModal } = this.props;

    this.setState({
      boxesToBeUpdated: [],
      selectedRows: []
    });
  
    closeMix2DModal();
  }

  handleGetMix2D = () => {
    const { updateQtyMix2D } = this.props;
    const { boxesToBeUpdated = [], selectedRows } = this.state;

    if (selectedRows && selectedRows.length) {
      selectedRows.forEach(({
        id: stageId,
        box_qty: boxQty,
        received_quantity: receivedQty,
        shipment_id,
        vendoritem
      }) => {
        const { asin } = vendoritem || {};
        const isUpdated = boxesToBeUpdated.some(({ id }) => id === stageId);

        if (!isUpdated) {
          boxesToBeUpdated.push({
            shipment_id,
            asin,
            id: stageId,
            quantity_to_be_boxed: receivedQty - boxQty
          });
        }
      });

      updateQtyMix2D({
        boxCount: 1,
        shipmentId: boxesToBeUpdated[0].shipment_id,
        workOrders: boxesToBeUpdated
      });
    }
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

  handleSelection = () => {
    const selectedRows = this.gridApi.getSelectedRows();
    this.setState({ selectedRows });
  }

  render() {
    const { isMix2DModalOpen, mix2DLabel } = this.props;
    const { looseItems, fetching } = mix2DLabel || {};
    const { selectedRows } = this.state;
    return (
      <Modal
        width='60%'
        visible={isMix2DModalOpen}
        footer={null}
        onCancel={this.handleClose}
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
                disabled={!selectedRows || !selectedRows.length}
                key='2'
                onClick={this.handleGetMix2D}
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

const mapStateToProps = ({ shipment }) => ({
  ...shipment
});

export default connect(mapStateToProps, actions)(Mix2DLabelModal);
