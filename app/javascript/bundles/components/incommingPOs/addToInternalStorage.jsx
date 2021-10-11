import React, { Component } from 'react';
import { Drawer, Spin, Pagination, Button, Icon, Select, InputNumber, Tooltip, Modal, Form, Input } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import HistoryModal from './HistoryModal';

const { Group } = Input;
const { Option } = Select;

const formItemLayout = {
  labelCol: {
    sm: { span: 24 }
  },
  wrapperCol: {
    sm: { span: 24 }
  }
};

let nodeToBeUpdated;
class AddToInternalStorageGrid extends Component {

  state = {
    openModal: false,
    seeHistoryButton: false,
    selectedPendingPoId: ''
  }

  updateQuantity = (e, QuantityType, vendoritem_id) => {
    const { saveQuantities } = this.props;
    saveQuantities(e, QuantityType, vendoritem_id);
  }

  columnDefinitions = [
    {
      headerName: 'Title',
      field: 'vendoritem.seller_sku.item_name',
      width: 160,
      cellRenderer: ({ value, data }) => {
        const { vendoritem } = data || {};
        const { vendorasin } = vendoritem || {};
        const { small_image } = vendorasin || {};
        return (
          `<img style='margin-right:10px' width='30px' height='30px' src='${small_image ? small_image : '/assets/no-image.png'}' />${value || 'N/A'}`
        )
      }
    },
    {
      headerName: 'Asin',
      field: 'vendoritem.vendorasin.asin',
      width: 100,
      cellRendererFramework: ({ value, data }) => {
        const { vendoritem } = data || {};
        const { asin } = vendoritem || {};
        const finalAsin = value ? value : asin;
        return (
          <a href={`https://www.amazon.com/dp/${finalAsin}`} target={'_blank'}>{finalAsin}</a>
        )
      }
    },
    {
      headerName: 'Vendor Sku',
      field: 'vendoritem.vendorsku',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'UPC',
      field: 'upc',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Distro Cost',
      field: 'distro_cost',
      width: 120,
      cellRenderer: ({ value }) => (value && (value >= 0)) ? `$${value}` : '$0'
    },
    {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Order',
          field: 'order_quantity',
          width: 130,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Received',
          field: 'quantity_present_in_location_items',
          width: 130,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Remaining',
          field: 'remaining_qunatity',
          width: 130,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
      ]
    },
    {
      headerName: 'Actions',
      width: 120,
      pinned: 'right',
      cellRendererFramework: ({ data, node }) => {
        return (
          <Group>
            <Tooltip title="Receive History">
              <Button
                size="small"
                icon="unordered-list"
                onClick={() => this.seeHistoryButtonClicked(data, node)}
              />
            </Tooltip>
          </Group>

        )
      }
    }
  ];


  seeHistoryButtonClicked = (data, node) => {
    const { getSavedHistory } = this.props || {};
    const { id } = data || {};
    nodeToBeUpdated = node;
    this.setState({ seeHistoryButton: true, selectedPendingPoId: id })
    getSavedHistory(id);
  }

  locationChangeHandler = (value, feild, vendoritem_id) => {
    const { saveQuantities } = this.props;
    saveQuantities(value, feild, vendoritem_id);
  }

  defaultColDef = {
    resizable: true,
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  openLocationModal = () => {
    this.setState({
      openModal: true
    })
  }

  closeModal = () => {
    this.setState({
      openModal: false
    })
  }

  addLocation = (locationPallet, locationRow, userId) => {
    let row, pallet;
    pallet = locationPallet,
      row = locationRow;

    const { saveNewLocation, getLocations } = this.props

    saveNewLocation({ row, pallet, userId }).then((payload) => {
      const { isAdded } = payload || {};
      if (isAdded) {
        this.closeModal();
        getLocations(userId).then(() => {
          this.gridApi.refreshCells({ column: 'Location', force: true })
        })
      }
    })
  };

  addToInternalStorage = (userId, rowId) => {
    const { savePendingPos, closeAddToInternalStorageDrawer, getAddresses } = this.props;;
    savePendingPos(userId, rowId).then(({ status }) => {
      if (status == 200) {
        closeAddToInternalStorageDrawer();
        getAddresses();
      }
    });
  }


  closeHistoryModal = () => {
    const { pending_po_index_id, getPendingPoIndexes } = this.props;
    this.setState({ seeHistoryButton: false });
    getPendingPoIndexes(pending_po_index_id, this.state.selectedPendingPoId).then(({ payload }) => {
      const { pending_pos } = payload || {};
      nodeToBeUpdated.data = pending_pos[0];
      this.gridApi.redrawRows({
        rowNodes: [nodeToBeUpdated]
      });
      nodeToBeUpdated = undefined
    })
  }



  render() {

    const { addToWorkModalOpen, closeAddToInternalStorageDrawer, pending_pos, addToInternalStorageGridData, form, fetchingInternalStorageLocations, disableAddToInternalStorage } = this.props || {};
    const { vendor, id: rowId, po_code, po_name } = addToInternalStorageGridData || {};
    const { user } = vendor || {}
    const { id: userId } = user || {}
    const { openModal } = this.state;

    return (
      <div id="mainDivForAddToInternalStorageGrid-base">
        <Drawer
          title="Po Items"
          closable={true}
          style={{
            marginTop: '55px',
          }}
          width='80%'
          placement="right"
          bodyStyle={{ height: 'calc(100% - 55px)' }}
          onClose={closeAddToInternalStorageDrawer}
          visible={addToWorkModalOpen}
          destroyOnClose={true}
        >
          <Spin tip='Loading...' spinning={fetchingInternalStorageLocations} style={{ paddingTop: '2.5rem' }}>
            <div className='ag-theme-balham' style={{ height: 'calc(100vh - 137px)', paddingTop: '1.5rem' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                rowData={pending_pos}
                rowHeight={30}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                defaultColDef={this.defaultColDef}
              />
            </div>
          </Spin>
          <HistoryModal
            closeHistoryModal={this.closeHistoryModal}
            {...this.state}
            {...this.props}
            saveNewLocations={(locationPallet, locationRow, user_id) => this.addLocation(locationPallet, locationRow, user_id)}
          />
        </Drawer>
      </div>
    )
  }
}


export default AddToInternalStorageGrid;