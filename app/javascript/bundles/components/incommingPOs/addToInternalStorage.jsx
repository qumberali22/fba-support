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
        // {
        //   headerName: 'Sellable',
        //   field: '',
        //   width: 130,
        //   cellRendererFramework: ({ data }) => {
        //     const { obj, objectsArr } = this.props;
        //     const { vendoritem_id } = data || {};
        //     const item = objectsArr.find(({ storeditem_id }) => storeditem_id === vendoritem_id);
        //     return (
        //       item ?
        //         <InputNumber
        //           defaultValue={item.sellable_quantity ? item.sellable_quantity : ""}
        //           onChange={(e) => this.updateQuantity(e, 'sellable_quantity', vendoritem_id)}
        //           size="small"
        //         /> :
        //         <InputNumber
        //           // defaultValue={item.sellable_quantity ? item.sellable_quantity : ""}
        //           onChange={(e) => this.updateQuantity(e, 'sellable_quantity', vendoritem_id)}
        //           size="small"
        //         />
        //     )
        //   }
        // },
        // {
        //   headerName: 'UnSellable',
        //   field: '',
        //   width: 150,
        //   cellRendererFramework: ({ data }) => {
        //     const { objectsArr } = this.props;
        //     const { vendoritem_id } = data || {};
        //     const item = objectsArr.find(({ storeditem_id }) => storeditem_id === vendoritem_id)

        //     return (
        //       item ?
        //         <InputNumber
        //           defaultValue={item.unsellable_quantity}
        //           onChange={(e) => this.updateQuantity(e, 'unsellable_quantity', vendoritem_id)}
        //           size="small"
        //         /> :
        //         <InputNumber
        //           // defaultValue={item.unsellable_quantity}
        //           onChange={(e) => this.updateQuantity(e, 'unsellable_quantity', vendoritem_id)}
        //           size="small"
        //         />
        //     )
        //   }
        // }
      ]
    },
    // {
    //   headerName: 'Location',
    //   field: 'bundle_cost',
    //   width: 190,
    //   cellRendererFramework: ({ data }) => {
    //     const { vendoritem_id } = data || {};
    //     const { locations, objectsArr } = this.props;
    //     const item = objectsArr.find(({ storeditem_id }) => storeditem_id === vendoritem_id);
    //     const defaultLocation = item && item.location_id ? locations.find(({ id }) => id === item.location_id) : '';
    //     const locat = locations && locations.map(({ pallet, row, id, warehouse_id }, index) => {
    //       return <Option key={index} value={`${id}-${warehouse_id}`}>{pallet}{row}</Option>
    //     })

    //     return (
    //       defaultLocation ?
    //         <Select
    //           style={{ width: '95%', marginRight: 5 }}
    //           defaultValue={defaultLocation ? `${defaultLocation.pallet}${defaultLocation.row}` : 'Pick A Location'}
    //           placeholder='Pick A Location'
    //           size="small"
    //           onChange={(value) => this.locationChangeHandler(value, 'location_id', vendoritem_id)}
    //           allowClear
    //         >
    //           {locat}
    //         </Select>
    //         :
    //         <Select
    //           style={{ width: '95%', marginRight: 5 }}
    //           placeholder='Pick A Location'
    //           size="small"
    //           onChange={(value) => this.locationChangeHandler(value, 'location_id', vendoritem_id)}
    //           allowClear
    //         >
    //           {locat}
    //         </Select>
    //     )
    //   }
    // },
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

    const { form, saveNewLocation, getLocations, getPendingPoIndexes } = this.props
    // const { validateFieldsAndScroll } = form;
    // validateFieldsAndScroll((err, values) => {
    // if (err) return;
    // const { pallet, row } = values;

    saveNewLocation({ row, pallet, userId }).then((payload) => {
      const { isAdded } = payload || {};
      if (isAdded) {
        this.closeModal();
        getLocations(userId).then(() => {
          this.gridApi.refreshCells({ column: 'Location', force: true })
        })
      }
    })
    // })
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
      const { id } = pending_pos[0];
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
          {/* <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h4>Add Item to Locations against the Po # {po_code ? po_code : po_name}</h4>
            <Tooltip title="Add new Location">
              <Button
                size="small"
                type="primary"
                style={{ marginRight: '2rem' }}
                onClick={this.openLocationModal}
              >
                Add New Locations
                <Icon type="plus-circle" />
              </Button>
            </Tooltip>
          </div> */}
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
            {/* <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem', marginRight: '6rem' }}>
              <Tooltip title={disableAddToInternalStorage ? "Sellable and Location feild is require.Please fill these feilds." : ""}>
                <Button
                  disabled={disableAddToInternalStorage}
                  type="primary"
                  onClick={() => this.addToInternalStorage(userId, rowId)}
                >
                  Add to Internal Storage
              </Button>
              </Tooltip>
            </div> */}
          </Spin>
          <HistoryModal
            closeHistoryModal={this.closeHistoryModal}
            {...this.state}
            {...this.props}
            saveNewLocations={(locationPallet, locationRow, user_id) => this.addLocation(locationPallet, locationRow, user_id)}
          />
          {/* <Modal
            title="Add Locations"
            destroyOnClose={true}
            visible={openModal}
            // onOk={() => this.addLocation(userId)}
            onCancel={this.closeModal}
            closable={false}
            okText="Add Location"
          >
            <div style={{ marginTop: '3rem' }}>
              <Form
                {...formItemLayout}
                layout="vertical"
                colon={false}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ width: '45%' }}>
                    <Form.Item>
                      {
                        getFieldDecorator('pallet', {
                          rules: [
                            { required: true, message: 'Please enter the Pallet No' }
                          ]
                        })(
                          <Input addonBefore="Pallet No" />
                        )
                      }
                    </Form.Item>

                  </div>
                  <div style={{ width: '45%' }}>
                    <Form.Item>
                      {
                        getFieldDecorator('row', {
                          rules: [
                            { required: true, message: 'Please enter the Row No' }
                          ]
                        })(
                          <Input addonBefore="Row No" />
                        )
                      }
                    </Form.Item>
                  </div>
                </div>
              </Form>
            </div>
          </Modal> */}
        </Drawer>
      </div>
    )
  }
}


export default AddToInternalStorageGrid;