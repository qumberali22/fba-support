import React, { Component } from 'react'
import { Modal, Spin, Drawer, Button, Icon, Tooltip, Layout, Menu, Dropdown, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { isEmpty } from 'lodash';
import ItemsInBox from './ItemsInBox';

const { Sider } = Layout;
export default class AddToShipmentModal extends Component {

  state = {
    boxesMenu: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 },],
    selectedBox: 1,
    // remainingQuantityToBeBoxed: 0,
    // remainingQuantityToBeBoxed: 0,
    remainingQuantityToBeBoxed: [],

    box_items: [],
    disableAddToBox: false
  }

  setValue = (params) => {
    let isValueChanged = false;

    const { box_items } = this.state;
    let localBoxItems = box_items;
    const { data } = params || {}
    const { quantity_shipped, quantity_in_box, id } = data || {}

    if (params.newValue !== quantity_shipped - quantity_in_box && params.newValue <= quantity_shipped - quantity_in_box) {
      if (params.newValue <= 0) {
        notification.error({
          message: 'ERROR',
          description: 'Enter a Valid Boxed Quantity',
          top: 65
        });
        return isValueChanged
      } else if (params.newValue && !isNaN(params.newValue) && !isEmpty(params.newValue) && !(params.newValue.trim() === "")) {
        const quantity = Number(params.newValue);
        const itemToUpdate = box_items ? box_items.findIndex((item) => item.inbound_shipment_item_id == id) : null;
        if (itemToUpdate >= 0) {
          localBoxItems[itemToUpdate].quantity = quantity;
          // this.setState({ remainingQuantityToBeBoxed: quantity, box_items: localBoxItems })
          this.setState({ remainingQuantityToBeBoxed: [...this.state.remainingQuantityToBeBoxed, { id, value: params.newValue }], box_items: localBoxItems })
          return true
        } else {
          // this.setState({ remainingQuantityToBeBoxed: quantity })
          this.setState({ remainingQuantityToBeBoxed: [...this.state.remainingQuantityToBeBoxed, { id, value: params.newValue }] })
          return true;
        }
      }
    } else {
      notification.error({
        message: 'ERROR',
        description: 'Entered Quantity cannot be exceed by bundle Shipped',
        top: 65
      })
      return isValueChanged;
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
    },
    {
      headerName: 'Seller SKU',
      field: 'seller_sku',
      width: 130,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'FNSKU',
      field: 'fnsku',
      width: 130,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 130,
      sortable: true,
      cellRendererFramework: ({ value }) =>
        value
          ? <a href={`https://www.amazon.com/gp/product/${value}`} target="_blank">{value}</a>
          : <div>N/A</div>
    }, {
      headerName: 'Bundles Shipped',
      field: 'quantity_shipped',
      width: 150,
      sortable: true
    }, {
      headerName: 'Date Expiry',
      field: 'expired_date',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Boxed Quantity',
      field: 'quantity_in_box',
      cellRenderer: ({ value }) => (value || value == 0) ? value : 'N/A'
    },
    {
      headerName: 'Remaining to be Boxed',
      editable: true,
      width: 175,
      cellRendererFramework: ({ value, data }) => {
        const { quantity_in_box, quantity_shipped, id } = data || {};
        const fieldValue = this.state.remainingQuantityToBeBoxed.filter((e) => e.id == id)
        return (
          <div>
            {/* {this.state.remainingQuantityToBeBoxed.length > 0 ? this.state.remainingQuantityToBeBoxed : quantity_shipped - quantity_in_box} */}
            {fieldValue.length > 0 ? fieldValue[0].value : quantity_shipped - quantity_in_box}
            <Icon type="edit" style={{ float: "right", fontSize: "16px", marginTop: "5px" }} />
          </div>
        )
      },
      valueSetter: this.setValue,
    },
  ];

  handleRemoveItem = ({ id }) => {
    const { removeItemFromShiment, getShipmentItems, getStagingInventory, shipmentItemId } = this.props;

    removeItemFromShiment({ id })
      .then(() => {
        getShipmentItems({ id: shipmentItemId })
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

  handleRowSelected = () => {
    const rows = this.gridApi.getSelectedRows();

    let deselectedRow = rows.find(row => row.quantity_in_box - row.quantity_shipped == 0)

    if (deselectedRow) {
      const node = this.gridApi.getRowNode(deselectedRow?.id);
      node.setSelected(false);
      return;
    }

    let filteredRow = rows.filter((row) => row.quantity_in_box - row.quantity_shipped !== 0);
    const { remainingQuantityToBeBoxed } = this.state;
    if (filteredRow.length > 0) {

      let box_items = filteredRow.map((row) => {
        const { id, inbound_shipment_id, quantity_shipped, quantity_in_box } = row || {};
        const constValue = this.state.remainingQuantityToBeBoxed?.filter((e) => e.id === id)
        return {
          inbound_shipment_item_id: id,
          inbound_shipment_id,
          // quantity: remainingQuantityToBeBoxed ? remainingQuantityToBeBoxed : quantity_shipped - quantity_in_box
          quantity: constValue.length > 0 ? constValue[0].value : quantity_shipped - quantity_in_box
        }
      });

      this.setState({ box_items })
    } else {
      notification.error({
        message: 'ERROR',
        description: 'Please Select the Valid Shipment Items',
        top: 65
      })
    }

  }

  addItemsToBox = (box_id) => {

    const { addItemToBox, getBoxById, setBoxId, shipmentItemId, getShipmentItems } = this.props
    const { box_items } = this.state
    if (box_items && box_items.length > 0) {
      this.setState({ disableAddToBox: true })
      addItemToBox(box_items, box_id).then(() => {
        setBoxId(box_id);
        getBoxById().then(() => {
          this.setState({ remainingQuantityToBeBoxed: [], disableAddToBox: false, box_items: [] })
          getShipmentItems({ id: shipmentItemId });
        })
      })
    } else {
      notification.error({
        message: 'ERROR',
        description: 'No Box Item Selected',
        top: 65
      })
    }
  }

  render() {
    const { isShipmentItemModalOpen, onClose, shipmentItems, clearBoxData } = this.props;
    const { fetching, inboundShipmentItems } = shipmentItems || {};
    const { boxes } = this.props || {};

    let boxMenu = (
      <Menu >
        {
          boxes?.map((boxContent, index) => {
            return (
              <Menu.Item key={index} onClick={() => this.addItemsToBox(boxContent?.id)} >
                BOX {index + 1}
              </Menu.Item>
            )
          })
        }
      </Menu>
    )

    return (

      <Drawer
        placement="right"
        width='80%'
        visible={isShipmentItemModalOpen}
        closable={false}
        destroyOnClose={true}
        title='Shipment Items'
        onClose={() => {
          this.setState({ remainingQuantityToBeBoxed: [] });
          clearBoxData();
          return onClose();
        }}
        style={{
          marginTop: '45px',
        }}

      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-2rem' }}>
          <Dropdown trigger={['click']} overlay={boxMenu} disabled={this.state.disableAddToBox}>
            <Button
              type="primary"
              size="default"
            >
              Add To Box
              <Icon type="down" />
            </Button>
          </Dropdown>
        </div>
        <div style={{ marginTop: '0.5rem' }}>
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: 'calc(100vh - 65vh)' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                rowData={inboundShipmentItems}
                rowHeight={30}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressRowDeselection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                rowMultiSelectWithClick={true}
                defaultColDef={this.defaultColDef}
                onRowSelected={this.handleRowSelected}
              />
            </div>
          </Spin>
        </div>
        <ItemsInBox
          {...this.state}
          {...this.props}
        />
      </Drawer>
    );
  }
}
