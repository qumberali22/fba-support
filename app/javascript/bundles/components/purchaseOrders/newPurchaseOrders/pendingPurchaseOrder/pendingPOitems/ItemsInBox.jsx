import React, { Component } from 'react';
import { Button, Icon, Tooltip, Layout, Menu, Spin, Input, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { isEmpty } from 'lodash';
import { wholeNumber } from '../../../../../../utils/regex'
import ShipmentBoxModal from './ShipmentBoxModal.jsx';

const { Sider } = Layout

const { Group } = Input
class ItemsInBox extends Component {

  state = {
    selectedBox: null,
    openShipmentBoxModal: false,
    isDimensionsEditable: false
  }

  componentDidUpdate(prevProps) {
    const { defaultSelectedBox, boxes } = this.props;
    if (boxes[0] !== prevProps.boxes[0]) {
      this.setState({ selectedBox: boxes[0]?.id })
    }
  }

  setBoxedQuantity = (params) => {
    const { updateQuantity, shipmentItems, getShipmentItems } = this.props;
    const { inboundShipmentItems } = shipmentItems || {}
    const { data, node } = params || {};
    let isValueChanged = false;
    const { id } = data || {}

    if (!wholeNumber.test(params.newValue)) {
      notification.error({
        message: 'ERROR',
        description: 'Please add a valid quantity',
        top: 65
      })
      return isValueChanged
    }

    if (params.newValue <= 0) {
      notification.error({
        message: 'UPDATE QUANTITY',
        description: 'Cannot update invalid quantity ',
        top: 65
      })
      return isValueChanged;
    }
    if (params.newValue && !isNaN(params.newValue) && !isEmpty(params.newValue) && !(params.newValue.trim() === "")) {
      const quantity = Number(params.newValue);
      let matchedItem = inboundShipmentItems.filter((item) => item.id == data.inbound_shipment_item_id)

      if (quantity <= params.oldValue + (matchedItem[0]?.quantity_shipped - matchedItem[0]?.quantity_in_box)) {
        updateQuantity(id, quantity).then(({ updated }) => {
          if (updated) {
            getShipmentItems({ id: matchedItem[0]?.inbound_shipment_id })
          }
        })
        data.quantity = quantity;
        return true;
      }
      else {
        notification.error({
          message: 'DELETE BOX',
          description: "Can't set quantity more than shipment quantity!",
          top: 65
        });
      }
    }
    return isValueChanged;
  }

  columnDefinitions = [
    {
      headerName: 'Seller Sku',
      field: 'sku',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'FNSKU',
      field: 'fnsku',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'ASIN',
      field: 'asin',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Quantity',
      field: 'quantity',
      width: 120,
      editable: true,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {value || value == 0 ? value : 'N/A'}
            <Icon type="edit" style={{ float: "right", fontSize: "16px", marginTop: "5px" }} />
          </div>
        )
      },
      valueSetter: this.setBoxedQuantity
    },
    {
      headerName: 'Actions',
      width: 100,
      pinned: 'right',
      cellRendererFramework: ({ data, node }) => {
        const { s_box_id, id } = data || {}

        return (
          <Group compact>
            <Tooltip title="Remove the Bundle">
              <Button
                size="small"
                icon="delete"
                type="danger"
                onClick={() => this.deleteHandler(s_box_id, id)}
              />
            </Tooltip>
          </Group>
        )
      }
    }
  ]

  newBoxButtonHandler = (dimension_obj) => {
    const { createNewBox, getAllBoxes, setBoxId, shipmentItemId, shipmentItems, getBoxById } = this.props;
    const { inboundShipmentItems } = shipmentItems || {};
    const { inbound_shipment } = inboundShipmentItems[0] || {};
    const { transport_plan_id } = inbound_shipment;
    dimension_obj.transport_content_id = transport_plan_id;

    createNewBox(shipmentItemId, dimension_obj).then(() => {
      this.setState({ openShipmentBoxModal: false });
      getAllBoxes(shipmentItemId).then((res) => {
        const { payload } = res || {}
        const { boxes } = payload || {}
        if (payload) {
          setBoxId(boxes[0]?.id);
          getBoxById();
        }
      })
    })
  }

  itemChangeHandler = ({ item, key, keyPath, selectedKeys }) => {
    this.setState({ selectedBox: key })
    const { setBoxId, getBoxById } = this.props;
    setBoxId(key);
    this.state.isDimensionsEditable ? getBoxById(key) : getBoxById();
  }

  onGridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false,
    deleteBoxItemId: ''
  }

  deleteHandler = (id, item_id) => {

    const promiseForSettingState = new Promise((resolve, resject) => {
      this.setState({ deleteBoxItemId: id });
      resolve('done')
    })

    promiseForSettingState.then(() => {

      const { deleteBoxContent, getAllBoxes, getBoxById, setBoxId, shipmentItemId, getShipmentItems, clearData } = this.props;

      deleteBoxContent(id, item_id ? item_id : null).then(() => {

        getShipmentItems({ id: shipmentItemId });
        getAllBoxes(shipmentItemId).then((res) => {
          const { payload } = res || {};
          const { boxes } = payload || {};
          this.setState({ deleteBoxItemId: '' })
          if (boxes.length > 0) {
            setBoxId(boxes[0]?.id);
            getBoxById();
          } else {
            clearData()
          }
        })
      })

    })
  }

  editHandler = (package_id, dimension_obj) => {
    const { updateBoxDimensions, shipmentItemId, getAllBoxes } = this.props;
    updateBoxDimensions(package_id, dimension_obj).then(() => {
      getAllBoxes(shipmentItemId).then((res) => {
        this.setState({ isDimensionsEditable: false, openShipmentBoxModal: false });
      })
    });
  }

  render() {
    const { boxes, fetching, fetchingForBoxes, fetchingForBoxData, boxGridData, defaultSelectedBox, getBoxById } = this.props || {};
    const { current_box_data, current_box_package } = boxGridData || {};
    const { id: package_id } = current_box_package || {};

    return (
      <div style={{ marginTop: '1rem' }}>
        <Spin tip="Loading" spinning={fetchingForBoxes}>

          <div
            style={{ display: 'flex', justifyContent: 'flex-end' }}
          >
            <Button
              size="small"
              type="primary"
              style={{ marginRight: '0.5rem' }}
              onClick={() => this.setState({ openShipmentBoxModal: true })}
            >
              <Icon type="plus" style={{ paddingLeft: '0.2rem' }} />
              New Box
            </Button>
          </div>
          <div style={{ display: 'flex', marginTop: '1rem', }}>
            <div>
              <div >
                <h4 style={{ fontWeight: 'bold' }}>Boxes</h4>
              </div>
              <Sider>
                {boxes.length > 0 &&
                  <Menu
                    mode="inline"
                    selectedKeys={`${defaultSelectedBox}`}
                    onClick={this.itemChangeHandler}
                    style={{ overflow: 'scroll', height: 'calc(100vh - 57vh)' }}
                  >
                    {
                      boxes.map((boxContent, index) => {
                        return (
                          <Menu.Item key={boxContent?.id}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ fontWeight: 'bold' }}>
                                BOX {index + 1}
                              </span>
                              <Group style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Tooltip title="Edit Selected Box" >
                                  <Button
                                    type="ghost"
                                    size="small"
                                    style={{ marginTop: '0.5rem' }}
                                    onClick={() => this.setState({ isDimensionsEditable: true, openShipmentBoxModal: true })}
                                  >
                                    <Icon type="edit" style={{ margin: '0' }} />
                                  </Button>
                                </Tooltip>
                                <Tooltip title="Delete Selected Box" >
                                  <Button
                                    type="danger"
                                    size="small"
                                    style={{ marginTop: '0.5rem' }}
                                    onClick={() => this.deleteHandler(boxContent.id)}
                                  >
                                    <Icon type="delete" style={{ margin: '0' }} />
                                  </Button>
                                </Tooltip>
                              </Group>
                            </div>
                          </Menu.Item>
                        )
                      })
                    }
                  </Menu>
                }
              </Sider>
            </div>

            <div style={{ marginLeft: '0.4rem' }}>
              <Spin tip='Loading...' spinning={fetchingForBoxData}>
                <div className='ag-theme-balham' style={{ height: 'calc(100vh - 59vh)', width: 'calc(77vw - 210px)' }}>
                  <AgGridReact
                    reactNext={true}
                    onGridReady={this.onGridReady}
                    rowSelection='multiple'
                    deltaRowDataMode={false}
                    animateRows={true}
                    columnDefs={this.columnDefinitions}
                    rowData={current_box_data}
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
          </div>
        </Spin>

        <ShipmentBoxModal
          {...this.state}
          closeShipmentBoxModal={() => this.setState({ openShipmentBoxModal: false, isDimensionsEditable: false })}
          createNewShipmentBox={(values) => this.newBoxButtonHandler(values)}
          editableData={current_box_package}
          isDataEditable={this.state.isDimensionsEditable}
          updateBoxDimensions={(values) => this.editHandler(package_id, values)}
        />
      </div >
    )
  }
}



export default ItemsInBox;
