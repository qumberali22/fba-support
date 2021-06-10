import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Button, Icon, InputNumber, Input, Tag, notification, Checkbox } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { connect } from 'react-redux';
import { debounce } from 'lodash';
import moment from 'moment';

import mix2DLabel from '../../../actions/utils/mix2DLablePdf';
import mix2DLabelForTesting from '../../../actions/utils/mix2DLablePdfForTesting';
import * as actions from '../../../actions/inboundFlow/shipment';
import { setSelectedValuesForAddToShipment } from '../../../actions/stagingInventory';

const initialState = {
  boxesToBeUpdated: [],
  selectedRows: [],
  numberOfBox: 1,
  selectedNodes: [],
  printLocation: true
}

class Mix2DLabelModal extends Component {
  state = { ...initialState };

  componentWillReceiveProps(nextProps) {
    const { clearSearchForMix2D } = this.props;
    const { mix2DLabel, setUpdateQtyFalse } = nextProps;
    const { qtyUpdated, searchedlooseItems } = mix2DLabel || {};

    if (qtyUpdated) {
      setUpdateQtyFalse();
    }

    if (searchedlooseItems && searchedlooseItems.length && this.gridApi) {
      searchedlooseItems.forEach((item) => {
        this.gridApi.updateRowData({ 'remove': [item] });
        this.gridApi.updateRowData({ add: [item], addIndex: 0 });
        this.gridApi.getRowNode(item.id).setSelected(true);
      });
      this.searchBox.state.value = '';
      clearSearchForMix2D();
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
      field: 'inbound_shipment_item.inbound_shipment.shipment_id',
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
      field: 'ppo_bundle_quantity',
      width: 120,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Pack',
      field: 'loose_box',
      width: 120,
      sortable: true,
      cellRendererFramework: ({ value }) => (
        value
          ? <Tag color='blue'>Loose Pack</Tag>
          : <Tag color='magenta'>Case Pack</Tag>
      )
    }, {
      headerName: 'Boxed Bundle(s)',
      field: 'boxed_quantity',
      width: 150
    }, {
      headerName: 'Boxable Bundle(s)',
      field: 'boxable_quantity',
      width: 150,
    }, {
      headerName: 'Bundle(s) to be Boxed',
      width: 170,
      cellRendererFramework: ({ data }) => {
        const { boxesToBeUpdated = [] } = this.state;
        const { id, boxable_quantity: boxableQuantity, shipment_id, vendoritem } = data || {};
        const { quantity_to_be_boxed: updatedBoxableQuantity } = boxesToBeUpdated.find(({ id: stageId }) => stageId === id) || {};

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
              autoFocus
              max={boxableQuantity}
              defaultValue={updatedBoxableQuantity || boxableQuantity}
            />
          </div>
        );
      }
    }
  ];

  handleChangeQtyToBeBoxed = debounce(({ shipment_id, asin, id: stageId, qty }) => {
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
    this.searchBox.focus();
  }, 1000)

  handleClose = () => {
    const { closeMix2DModal, setKeywordFilterForMix2DLabel, setSelectedValuesForAddToShipment } = this.props;

    this.setState({ selectedRows: [], boxesToBeUpdated: [] });
    closeMix2DModal();
    setKeywordFilterForMix2DLabel({});
    setSelectedValuesForAddToShipment({ selectedWorkOrder: null });
  }

  handleGetMix2D = () => {
    const { updateQtyMix2D, getLooseItemsByShipment, GetFBALabel, current_user, GetFBALabelForApi } = this.props;
    // const { current_user } = this.props;s
    const { boxesToBeUpdated = [], selectedRows, numberOfBox, printLocation } = this.state;

    const items = []
    let shipmentId;
    let userName;
    let inboundShipmentId;
    let shipmentName;
    let location;
    let dateCreated;

    if (selectedRows && selectedRows.length) {
      selectedRows.forEach(({
        id: stageId,
        boxable_quantity: boxableQuantity,
        vendoritem,
        inbound_shipment_item,
        expired_date
      }) => {
        const { asin, seller_sku, full_name } = vendoritem || {};
        const { user } = seller_sku || {};
        const { inbound_shipment_id, inbound_shipment } = inbound_shipment_item || {};
        const { shipment_id, shipment_name, locations, created_at } = inbound_shipment || {};
        const { fnsku } = seller_sku || {};
        shipmentId = shipment_id;
        userName = full_name;
        inboundShipmentId = inbound_shipment_id;
        shipmentName = shipment_name;
        location = locations;
        dateCreated = moment(created_at, 'MMMM DD, YYYY').format('DD/MM/YY');

        const { quantity_to_be_boxed } = boxesToBeUpdated.find(({ id }) => id === stageId) || {};
        const qty = quantity_to_be_boxed || boxableQuantity;

        let exp = null;
        if (expired_date) {
          exp = moment(expired_date, 'YYYY-MM-DD').format('YYMMDD');
        }

        if (!quantity_to_be_boxed) {
          boxesToBeUpdated.push({
            shipment_id,
            asin,
            id: stageId,
            quantity_to_be_boxed: qty
          });
        }

        items.push({ fnsku, qty, exp });
      });

      let stringLocation = ''
      if (location && location.length) {
        let firstTwoLocation = location
        if (location.length > 2) {
          firstTwoLocation = firstTwoLocation.slice(0, 2);
        }
        firstTwoLocation.forEach(({ location_number }, index) => {
          stringLocation += location_number;
          if (index !== firstTwoLocation.length - 1) stringLocation += ', ';
        });
      }

      mix2DLabel({ shipmentId, items, userName, shipmentName, locations: stringLocation, dateCreated, printLocation });

      if (current_user.id == 5 || current_user.warehouse_manager_id == 5) {
        const pdfDoc = mix2DLabel({ shipmentId, items, userName, shipmentName, locations: stringLocation, dateCreated, printLocation });
        if (pdfDoc) {
          GetFBALabelForApi({ inboundShipmentId, pdfDoc }).then((res) => {
            const { isDownloaded } = res || {};
            if (isDownloaded) {
              updateQtyMix2D({
                boxCount: numberOfBox,
                shipmentId,
                workOrders: boxesToBeUpdated
              }).then(() => {
                getLooseItemsByShipment({ shipmentId });
                this.state = initialState;
                this.setState({ selectedRows: [], boxesToBeUpdated: [] });
              })
            } else {
              Promise.all([
                new Promise((resolve) => resolve(mix2DLabelForTesting({ shipmentId, items, userName, shipmentName, locations: stringLocation, dateCreated, printLocation }))),
                GetFBALabel({ inboundShipmentId }),
                updateQtyMix2D({
                  boxCount: numberOfBox,
                  shipmentId,
                  workOrders: boxesToBeUpdated
                })
              ])
                .then(() => {
                  getLooseItemsByShipment({ shipmentId });
                  this.state = initialState;
                  this.setState({ selectedRows: [], boxesToBeUpdated: [] });
                });
            }
          })
        }
        //   Promise.all([
        //     new Promise((resolve) => resolve(mix2DLabel({ shipmentId, items, userName, shipmentName, locations: stringLocation, dateCreated, printLocation }))),
        //     GetFBALabelForApi({inboundShipmentId }),
        //     updateQtyMix2D({
        //       boxCount: numberOfBox,
        //       shipmentId,
        //       workOrders: boxesToBeUpdated
        //     })
        //   ])
        //     .then(() => {
        //       getLooseItemsByShipment({ shipmentId });
        //       this.state = initialState;
        //       this.setState({ selectedRows: [], boxesToBeUpdated: [] });
        //     });

      } else {
        Promise.all([
          new Promise((resolve) => resolve(mix2DLabelForTesting({ shipmentId, items, userName, shipmentName, locations: stringLocation, dateCreated, printLocation }))),
          GetFBALabel({ inboundShipmentId }),
          updateQtyMix2D({
            boxCount: numberOfBox,
            shipmentId,
            workOrders: boxesToBeUpdated
          })
        ])
          .then(() => {
            getLooseItemsByShipment({ shipmentId });
            this.state = initialState;
            this.setState({ selectedRows: [], boxesToBeUpdated: [] });
          });
      }

    }
  }

  setKeywordFilter = _.debounce(({ target: { value } }) => {
    const { searchLooseItems, mix2DLabel } = this.props;
    const { looseItems } = mix2DLabel || {};

    if (looseItems && looseItems.length && value) {
      const shipmentId = looseItems[0].shipment_id;
      searchLooseItems({ shipmentId, fnsku: value });
    }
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

  handleSelection = () => {
    const selectedRows = this.gridApi.getSelectedRows();
    this.setState({ selectedRows });
  }

  render() {
    const { isMix2DModalOpen, mix2DLabel, stagingInventory, selectedRow } = this.props;
    const { looseItems, fetching } = mix2DLabel || {};
    const { selectedRows, printLocation } = this.state;
    const { selectedWorkOrder } = stagingInventory || {};
    const { vendoritem } = selectedWorkOrder || {};

    const { user } = selectedRow || {};
    const { full_name } = vendoritem || user || {};
    return (
      <Modal
        width='70%'
        visible={isMix2DModalOpen}
        footer={null}
        onCancel={this.handleClose}
        destroyOnClose={true}>
        <div>
          <PageHeader
            style={{ height: '54px' }}
            title='Mix 2D Label'
            subTitle={
              <span style={{ fontSize: '13px', color: 'gray' }}>
                <Icon type='user' /> {full_name}
              </span>
            }
            extra={[
              <Checkbox
                checked={printLocation}
                onChange={({ target: { checked } }) => this.setState({ printLocation: checked })}
                key='1'>
                Print Location on Label
              </Checkbox>,
              <Input
                key='2' x
                onChange={(e) => {
                  e.persist();
                  this.setKeywordFilter(e)
                }}
                autoFocus={true}
                ref={(ref) => this.searchBox = ref}
                placeholder="Search by FNSKU"
                style={{ width: '200px' }}
              />,
              <Button
                disabled={!selectedRows || !selectedRows.length}
                key='3'
                onClick={this.handleGetMix2D}
                icon='barcode'
                type="primary">
                Get Mix 2D Label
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
                enableCellTextSelection={true}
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

const mapStateToProps = ({ shipment, stagingInventory }) => ({
  ...shipment,
  stagingInventory
});

const mapActionsToProps = {
  ...actions,
  setSelectedValuesForAddToShipment
}

export default connect(mapStateToProps, mapActionsToProps)(Mix2DLabelModal);
