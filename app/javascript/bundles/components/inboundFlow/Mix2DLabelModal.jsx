import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Button, Icon, InputNumber, Input } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { connect } from 'react-redux';

import mix2DLabel from '../../actions/utils/mix2DLablePdf';
import * as actions from '../../actions/inboundFlow/shipment';

const initialState = {
  boxesToBeUpdated: [],
  selectedRows: [],
  numberOfBox: 1
}

class Mix2DLabelModal extends Component {
  state = { ...initialState };

  componentWillReceiveProps(nextProps) {
    const { mix2DLabel, setUpdateQtyFalse } = nextProps;
    const { qtyUpdated } = mix2DLabel || {};

    if (qtyUpdated) {
      this.handleMix2DLabel();
      setUpdateQtyFalse();
    }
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
      headerName: 'FNSKU',
      field: 'vendoritem.seller_sku.fnsku',
      width: 150,
      sortable: true,
    }, {
      headerName: 'Boxed Quantity',
      field: 'boxed_quantity',
      width: 150
    }, {
      headerName: 'Boxable Quantity',
      field: 'boxable_quantity',
      width: 150,
    }, {
      headerName: 'Quantity to be Boxed',
      width: 170,
      cellRendererFramework: ({ data }) => {
        const {
          id,
          boxable_quantity: boxableQuantity,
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
              onChange={(qty) => this.handleChangeQtyToBeBoxed({
                name,
                shipment_id,
                asin,
                id,
                qty
              })}
              size='small'
              min={1}
              max={boxableQuantity}
              defaultValue={boxableQuantity}
            />
          </div>
        );
      }
    }
  ];

  handleChangeQtyToBeBoxed = ({ shipment_id, asin, id: stageId, qty }) => {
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
    const { closeMix2DModal, setKeywordFilterForMix2DLabel } = this.props;

    this.setState({ selectedRows: [], boxesToBeUpdated: [] });
    closeMix2DModal();
    setKeywordFilterForMix2DLabel({});
  }

  handleGetMix2D = () => {
    const { updateQtyMix2D, getLooseItemsByShipment } = this.props;
    const { boxesToBeUpdated = [], selectedRows, numberOfBox } = this.state;

    if (selectedRows && selectedRows.length) {
      selectedRows.forEach(({
        id: stageId,
        boxable_quantity: boxableQuantity,
        shipment_id,
        vendoritem
      }) => {
        const { asin } = vendoritem || {};
        const isUpdated = boxesToBeUpdated.some(({ id }) => id === stageId);
        debugger
        if (!isUpdated) {
          boxesToBeUpdated.push({
            shipment_id,
            asin,
            id: stageId,
            quantity_to_be_boxed: boxableQuantity
          });
        }
      });

      updateQtyMix2D({
        boxCount: numberOfBox,
        shipmentId: boxesToBeUpdated[0].shipment_id,
        workOrders: boxesToBeUpdated
      })
        .then(() => {
          getLooseItemsByShipment({ shipmentId: boxesToBeUpdated[0].shipment_id });
        });
    }
  }

  setKeywordFilter = _.debounce(({ target: { value }}) => {
    const { setKeywordFilterForMix2DLabel, getLooseItemsByShipment } = this.props;
    const keyword = value;

    setKeywordFilterForMix2DLabel({ keyword });
    getLooseItemsByShipment();
  }, 500)

  handleMix2DLabel = () => {
    const { selectedRows, boxesToBeUpdated, numberOfBox } = this.state;
    const items = []
    let shipmentId;
    let userName;

    if (selectedRows && selectedRows.length) {
      selectedRows.forEach(({
        id: stageId,
        boxable_quantity: boxableQuantity,
        shipment_id,
        vendoritem
      }) => {
        const { seller_sku, full_name } = vendoritem || {};
        const { fnsku } = seller_sku || {};
        shipmentId = shipment_id;
        userName = full_name;

        const item = boxesToBeUpdated.find(({ id }) => id === stageId);

        if (item) {
          const { quantity_to_be_boxed } = item || {};
          items.push({ fnsku, qty:  quantity_to_be_boxed });
        } else {
          items.push({ fnsku, qty: boxableQuantity });
        }
      });

      mix2DLabel({ shipmentId, items, userName });
      this.state = initialState;
      this.setState({ selectedRows: [], boxesToBeUpdated: [] });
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
        width='70%'
        visible={isMix2DModalOpen}
        footer={null}
        onCancel={this.handleClose}
        destroyOnClose={true}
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
                  this.setKeywordFilter(e)
                }}
                placeholder="Search by FNSKU"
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
