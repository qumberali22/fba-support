import React from 'react';
import { round, findIndex, findKey } from 'lodash';
import { Spin, Pagination, Tag, PageHeader, Checkbox, Input, Select, Button, Tooltip, Icon, Popconfirm, Switch, InputNumber, Popover } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { connect } from 'react-redux';
import moment from 'moment';

import * as actions from '../../actions/stagingInventory';
import { openMix2DModal, getLooseItemsByShipment, getShipments, setShipmentFilterForMix2DLabel, setShipmentSelectedId, openShipmentDrawer, getShipmentItems } from '../../actions/inboundFlow/shipment';
import { getReceivings } from '../../actions/inboundFlow/inboundFlow';
import AddToShipmentModal from './AddToShipmentModal';
import AddToNewShipmentDrawer from './createNewShipment/AddToNewShipmentDrawer';
import mix2DLabel from '../../actions/utils/mix2DLablePdf';
import mix2DLabelForTesting from '../../actions/utils/mix2DLablePdfForTesting';
import UploadPictureDrawer from './UploadPictureDrawer';
import GatedActions from './GatedActions';
import DefaultActions from './DefaultActions';
import AddToStorageModal from './AddToStorageModal';
import { CONDITION_TYPE } from '../../constants/products';
import generateFnskuLabels from '../../../utils/utils';
import { exportAsXlsx } from '../../actions/utils/export';

const { Option } = Select;
const { Group } = Input;

class Grid extends React.Component {
  componentDidMount() {
    const { getStagingInventory, getUsersForFilter } = this.props;
    getStagingInventory()
    getUsersForFilter();
  }

  state = {
    isAddToNewShipmentDrawerOpen: false,
    isBoxContentModelOpen: false,
    isUploadPuctureDrawerOpen: false,
    isBeltMode: false,
    isModalOpen: false,
    selectedId: '',
    selectedNode: ''
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  formatPercent = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `${value}%`;
    }
    return value;
  }

  modalHandler = ({ node }) => {
    const { data } = node;
    const { id } = data;
    const { checkSKU, getLocations } = this.props;
    checkSKU({ id }).then(({ workOrder }) => {
      if (!workOrder) return;

      node.data = workOrder
      this.gridApi.refreshCells({
        rowNodes: [node],
        force: true,
        suppressFlash: true
      });

      const { vendoritem } = workOrder;
      const { seller_sku } = vendoritem || {};
      const { user_id } = seller_sku || {};

      getLocations({ userId: user_id });

      this.setState({
        isModalOpen: true,
        selectedId: id,
        selectedNode: node
      });
    });
  }

  handleChildInstance = ({ instance }) => {
    this.addToStorageModal = instance;
  }

  onSubmitNewLocation = ({ userId, setIsLocationPanelOpen, getParentFields, setParentFields, ...rest }) => {
    const { saveNewLocation, getLocations } = this.props;
    saveNewLocation({ userId, ...rest }).then(({ isAdded }) => {
      if (!isAdded) return;

      const { row, pallet } = rest;
      getLocations({ userId }).then(({ locations }) => {
        const { id } = locations.find((location) => row == location.row && pallet == location.pallet) || {};
        setParentFields({ location: id });
      });
      setIsLocationPanelOpen(false);
    });
  }

  columnDefinitions = [
    {
      headerName: 'Product',
      children: [
        {
          headerName: 'Received By',
          field: 'received_by.full_name',
          width: 150,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'User',
          field: 'vendoritem.seller_sku.recent_vendor.user.full_name',
          width: 150,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Company',
          field: 'vendoritem.vendor_obj.user.company.name',
          width: 150,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'PO#',
          field: 'workable.pending_po_index.po_code',
          width: 120,
          cellRenderer: ({ value, data }) => {
            const { po_name, workable } = data || {}
            const { pending_po_index } = workable || {};
            const { po_name: p_po_name } = pending_po_index || {};
            return (value || po_name || p_po_name || 'N/A');
          }
        }, {
          headerName: 'Title',
          field: 'vendoritem.seller_sku.item_name',
          width: 270,
          cellRenderer: ({ data, value }) => {
            const { vendoritem } = data || {};
            const { vendorasin, vendortitle } = vendoritem || {};
            const { small_image, name } = vendorasin || {};
            return `<img style='margin-right:10px' width='30px' height='30px' src='${small_image ? small_image : '/assets/no-image.png'}' />${name || value || vendortitle}`;
          }
        }, {
          headerName: 'ASIN',
          field: 'vendoritem.asin',
          width: 110,
          cellRendererFramework: ({ value }) =>
            <a href={`https://www.amazon.com/gp/product/${value}`} target="_blank">{value}</a>
        }, {
          headerName: 'Vendor',
          field: 'vendoritem.vendor',
          width: 90,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'UPC',
          field: 'vendoritem.vendorasin.upc',
          width: 110,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Vendor UPC',
          field: 'vendoritem.upc',
          width: 110,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Vendor SKU',
          field: 'vendoritem.vendorsku',
          width: 120,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'FNSKU',
          field: 'vendoritem.seller_sku.fnsku',
          width: 110,
          sortable: true
        }, {
          headerName: 'SKU Status',
          field: 'vendoritem.seller_sku.sku_status',
          width: 110,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Stranded',
          field: 'vendoritem.seller_sku.stranded',
          width: 100,
          cellRendererFramework: ({ value }) => {
            if (value === true) {
              return (
                <div>
                  <Tag color='#FF4848'>Yes</Tag>
                </div>
              );
            } else if (value === false) {
              return (
                <div>No</div>
              );
            }
            return <div>N/A</div>;
          }
        }, {
          headerName: 'Seller SKU',
          field: 'vendoritem.seller_sku.sku',
          width: 110,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }
      ]
    }, {
      headerName: 'Storage',
      children: [
        {
          headerName: 'Row',
          field: 'location_item.location.row',
          width: 90,
          sortable: true,
          cellRenderer: ({ value, data }) => {
            const { workable_type, workable } = data;
            if (workable_type === 'LocationItem') {
              const { location } = workable || {};
              return (location && location.row) || 'N/A';
            }

            return (value || 'N/A');
          }
        }, {
          headerName: 'Pallet',
          field: 'location_item.location.pallet',
          width: 90,
          sortable: true,
          cellRenderer: ({ value, data }) => {
            const { workable_type, workable } = data;
            if (workable_type === 'LocationItem') {
              const { location } = workable || {};
              return location?.pallet;
            }

            return (value || 'N/A');
          }
        }
      ]
    }, {
      headerName: 'Shipment',
      children: [
        {
          headerName: 'ID',
          field: 'inbound_shipment_item.inbound_shipment.shipment_id',
          width: 120,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Name',
          field: 'inbound_shipment_item.inbound_shipment.shipment_name',
          width: 150,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }, {
          headerName: 'Dest',
          field: 'inbound_shipment_item.inbound_shipment.destination_fulfillment_center_id',
          width: 80,
          sortable: true,
          cellRendererFramework: ({ value }) =>
            value
              ? <a target='_blank' href={`https://www.google.com/search?q=${value}`}>{value}</a>
              : <div>N/A</div>
        }, {
          headerName: 'Status',
          field: 'inbound_shipment_item.inbound_shipment.status',
          width: 90,
          sortable: true,
          cellRendererFramework: ({ value }) =>
            value
              ? <Tag color='red'>{value}</Tag>
              : <div>N/A</div>
        }, {
          headerName: 'Location',
          width: 120,
          cellRenderer: ({ data }) => {
            const { inbound_shipment_item } = data || {};
            const { inbound_shipment } = inbound_shipment_item || {};
            const { locations } = inbound_shipment || {};
            if (!locations || !locations.length) {
              return 'N/A';
            }

            let location = ''
            locations.forEach(({ location_number }, index) => {
              location += location_number;
              if (index !== locations.length - 1) location += ', ';
            });

            return location
          }
        }, {
          headerName: 'Bundle Quantity',
          field: 'ppo_bundle_quantity',
          width: 150,
          sortable: true,
          cellRenderer: ({ value }) => value || 'N/A'
        }
      ]
    }, {
      headerName: 'Received',
      children: [
        {
          headerName: 'No. Of Bundles',
          width: 140,
          sortable: true,
          cellRenderer: ({ data }) => {
            const { received_quantity, loose_box } = data || {};
            return loose_box ? received_quantity : "N/A"
          }
        }, {
          headerName: 'Number of Box',
          width: 140,
          sortable: true,
          cellRenderer: ({ data }) => {
            const { box_qty, loose_box } = data || {};
            return loose_box ? 'N/A' : box_qty;
          }
        }, {
          headerName: 'Bundles in a Box',
          width: 140,
          sortable: true,
          cellRenderer: ({ data }) => {
            const { case_qty, loose_box } = data || {};
            return loose_box ? "N/A" : case_qty;
          }
        }, {
          headerName: 'Units',
          width: 90,
          sortable: true,
          cellRenderer: ({ data }) => {
            const { received_quantity, ppo_bundle_quantity } = data || {};
            return received_quantity * (ppo_bundle_quantity || 1);
          }
        }
      ]
    }, {
      headerName: 'Stageable type',
      field: 'workable_type',
      width: 140,
      cellRendererFramework: ({ value }) => {
        if (value) {
          return <Tag color={value === 'PendingPo' ? 'magenta' : 'red'}>{value}</Tag>;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'In Shipment',
          field: 'in_shipment_quantity',
          width: 110,
          cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
        }, {
          headerName: 'Workable',
          field: 'workable_quantity',
          width: 110,
          cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
        }, {
          headerName: 'Printed Labels',
          field: 'printed_labels_count',
          width: 110,
          cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
        },
      ]
    }, {
      headerName: 'Cost',
      field: 'workable.cost',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Warehouse Paid',
      field: 'workable.warehouse_paid',
      width: 140,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Warehouse invoiced unit cost',
      field: 'workable.warehouse_invoiced_unit_cost',
      width: 210,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Stage status',
      field: 'workable.stage_status',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Prep Instruction',
      field: 'vendoritem.seller_sku.prepinstruction',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Expiry Date',
      field: 'expired_date',
      width: 170,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Created at',
      field: 'created_at',
      width: 170,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      colId: 'workorderModeActions',
      headerName: 'Actions',
      pinned: 'right',
      width: 200,
      cellRendererFramework: ({ data, node }) => {
        const {
          id,
          vendoritem,
          box_qty,
          case_qty,
          work_order_detail,
          inbound_shipment_item,
          images,
          isCheckSKULoading,
          expired_date,
          location_item,
          workable,
          workable_type,
          loose_box,
          received_quantity,
        } = data;
        const { seller_sku, full_name: userName, vendorasin, vendortitle } = vendoritem || {};
        const { fnsku, item_name, sku_status, stranded, user } = seller_sku || {};
        const hasDetails = work_order_detail != null;
        const { name } = vendorasin || {};

        const { inbound_shipment } = inbound_shipment_item || {};
        const { shipment_id: shipmentId, shipment_name, locations, created_at } = inbound_shipment || {};

        const { current_user } = this.props;
        const { email } = current_user || {};



        const emails = [
          {
            user: 'Steven R',
            email: 'steven@wraithco.com'
          }
        ];

        const isEmailValid = (current_user.id == 5 || current_user.warehouse_manager_id == 5);


        let location = ''
        if (locations && locations.length) {
          let firstTwoLocation = locations
          if (locations.length > 2) {
            firstTwoLocation = firstTwoLocation.slice(0, 2);
          }
          firstTwoLocation.forEach(({ location_number }, index) => {
            location += location_number;
            if (index !== firstTwoLocation.length - 1) location += ', ';
          });
        }

        const { GetFBALabel, getStagingInventory, setSelectedValuesForAddToShipment, GetFBALabelForApi } = this.props;

        if (stranded || sku_status != 'OK') {
          let disable = false;
          if (workable_type === 'LocationItem' && workable && workable.location) {
            disable = true;
          } else if (location_item) {
            disable = true;
          }
          return (
            <GatedActions
              data={data}
              onClickDelete={() => this.handleDeleteWorkOrder({ id })}
              recheckingSKU={isCheckSKULoading}
              onClickRecheckSKU={() => this.handleCheckSku({ node })}
              onClickUpload={() => {
                this.setState({ isUploadPuctureDrawerOpen: true });
                this.UploadPictureDrawer.setState({ urls: images });
                setSelectedValuesForAddToShipment({ selectedWorkOrder: data });
              }}
              onClickModal={() => this.modalHandler({ node })}
              allowDisable={disable}
              onClickDownload={() => {
                let qty;
                loose_box ? qty = received_quantity : qty = (box_qty * case_qty);
                return this.handleGetSticker(id, qty, expired_date);
              }}
            />
          );
        }

        let exp = null;
        if (expired_date) {
          exp = moment(expired_date, 'YYYY-MM-DD').format('YYMMDD');
        }

        return (
          <DefaultActions
            data={data}
            onClickGet2D={({ userBoxQty, printLocation }) => {
              const pdfDoc = this.handleBoxCententLabel({
                shipmentId,
                fnsku,
                numberOfBox: userBoxQty,
                qtyInBox: case_qty,
                userName,
                id,
                shipmentName: shipment_name,
                title: name || item_name || vendortitle,
                locations: location,
                dateCreated: moment(created_at, 'MMMM DD, YYYY').format('DD/MM/YY'),
                printLocation,
                exp,
                isEmailValid
              });

              if (isEmailValid) {
                GetFBALabelForApi({
                  stageId: id,
                  noOfLabels: userBoxQty,
                  pdfDoc,
                  shipmentId
                }).then((res) => {
                  const { isDownloaded, error } = res || {};
                  const { response } = error || {};
                  const { data } = response || {}


                  if (!isDownloaded) {

                    if (data.message.includes('This operation is only available on production!')) {
                      let qtyInBox = case_qty;
                      const items = [
                        { fnsku, qty: qtyInBox, exp }
                      ];

                      mix2DLabelForTesting({
                        shipmentId,
                        items,
                        userName,
                        numberOfBox: box_qty,
                        shipmentName: shipment_name,
                        title: name || item_name || vendortitle,
                        is2D: true,
                        locations: location,
                        dateCreated: moment(created_at, 'MMMM DD, YYYY').format('DD/MM/YY'),
                        printLocation,
                        isEmailValid
                      });
                    }

                    return
                  };
                  getStagingInventory();
                });
              } else {
                GetFBALabel({
                  stageId: id,
                  noOfLabels: userBoxQty,
                  pdfDoc,
                  shipmentId
                }).then(({ isDownloaded }) => {
                  if (!isDownloaded) return;
                  getStagingInventory();
                });
              }
            }}
            onClickGetAll2D={({ printLocation }) => {
              const pdfDoc = this.handleBoxCententLabel({
                shipmentId,
                fnsku,
                numberOfBox: box_qty,
                qtyInBox: case_qty,
                userName,
                id,
                shipmentName: shipment_name,
                title: name || item_name || vendortitle,
                locations: location,
                dateCreated: moment(created_at, 'MMMM DD, YYYY').format('DD/MM/YY'),
                printLocation,
                exp,
                isEmailValid
              });

              if (isEmailValid) {
                GetFBALabelForApi({
                  stageId: id,
                  noOfLabels: null,
                  pdfDoc,
                  shipmentId
                }).then((res) => {
                  const { isDownloaded, error } = res || {};
                  const { response } = error || {};
                  const { data } = response || {}
                  if (!isDownloaded) {
                    if (data.message.includes('Unable to generate combine labels') || data.message.includes('This operation is only available on production')) {
                      let qtyInBox = case_qty;
                      const items = [
                        { fnsku, qty: qtyInBox, exp }
                      ];


                      mix2DLabelForTesting({
                        shipmentId,
                        items,
                        userName,
                        numberOfBox: box_qty,
                        shipmentName: shipment_name,
                        title: name || item_name || vendortitle,
                        is2D: true,
                        locations: location,
                        dateCreated: moment(created_at, 'MMMM DD, YYYY').format('DD/MM/YY'),
                        printLocation,
                        isEmailValid
                      });
                    }
                    return
                  };
                  getStagingInventory();
                });

              } else {
                GetFBALabel({
                  stageId: id,
                  noOfLabels: null,
                  pdfDoc,
                  shipmentId
                }).then(({ isDownloaded }) => {
                  if (!isDownloaded) return;
                  getStagingInventory();
                });

              }

            }}
            onClickCasePackShipment={() => this.handleModalOpen({ id, hasDetails })}
            onClickLoosePackShipment={() => this.handleModalOpen({ id, hasDetails, isCasePack: false, data })}
            onClickMix2DLabel={() => this.handleMix2DLabel({ shipmentId, data })}
            onClickDelete={() => this.handleDeleteWorkOrder({ id })}
            onClickDownload={() => {
              let qty;
              loose_box ? qty = received_quantity : qty = (box_qty * case_qty);
              return this.handleGetSticker(id, qty, expired_date);
            }
            }
          />
        );
      }
    }, {
      colId: 'beltModeActions',
      headerName: 'Actions',
      pinned: 'right',
      width: 100,
      cellRendererFramework: ({ data }) => {
        const { removeFromBelt, getStagingInventory } = this.props;
        const { id, inbound_shipment_item } = data;

        const { inbound_shipment } = inbound_shipment_item || {};
        const { shipment_id, locations } = inbound_shipment || {};

        let location = ''
        if (locations && locations.length) {
          locations.forEach(({ location_number }, index) => {
            location += location_number;
            if (index !== locations.length - 1) location += ', ';
          });
        }

        return (
          <Popconfirm
            placement="left"
            disabled={!shipment_id}
            title={
              <div>
                Do you want to remove from Belt and place to the location(s) #
                <Tag color="red" style={{ marginLeft: '5px' }}><b>{location}</b></Tag>
              </div>
            }
            onConfirm={() => removeFromBelt({ id, location }).then(() => getStagingInventory())}
            okText='Remove from Belt'
            okButtonProps={{
              type: 'danger',
              style: {
                backgroundColor: '#f5222d',
                color: '#fff'
              }
            }}>
            <Tooltip title='Remove from Belt'>
              <Button
                disabled={!shipment_id}
                type='danger'
                style={{
                  width: 35,
                  marginRight: 5
                }}
                icon='close-circle'
                size='small'
              />
            </Tooltip>
          </Popconfirm>
        )
      }
    }
  ];


  get2DLabelFromShipment = (work_order) => {

    const { selectedWorkOrder, GetFBALabelForApi } = this.props;

    if (work_order) {
      const {
        id,
        vendoritem,
        box_qty,
        case_qty,
        work_order_detail,
        inbound_shipment_item,
        images,
        isCheckSKULoading,
        expired_date,
        location_item,
        workable,
        workable_type,
        loose_box,
        received_quantity,
      } = work_order || {};
      const { seller_sku, full_name: userName, vendorasin, vendortitle } = vendoritem || {};
      const { fnsku, item_name, sku_status, stranded, user } = seller_sku || {};
      const hasDetails = work_order_detail != null;
      const { name } = vendorasin || {};

      const { inbound_shipment } = inbound_shipment_item || {};
      const { shipment_id: shipmentId, shipment_name, locations, created_at } = inbound_shipment || {};

      const { current_user } = this.props;
      const { email } = current_user || {};

      let exp = null;
      if (expired_date) {
        exp = moment(expired_date, 'YYYY-MM-DD').format('YYMMDD');
      }

      let location = ''
      if (locations && locations.length) {
        let firstTwoLocation = locations
        if (locations.length > 2) {
          firstTwoLocation = firstTwoLocation.slice(0, 2);
        }
        firstTwoLocation.forEach(({ location_number }, index) => {
          location += location_number;
          if (index !== firstTwoLocation.length - 1) location += ', ';
        });
      }

      const emails = [
        {
          user: 'Steven R',
          email: 'steven@wraithco.com'
        }
      ];

      const isEmailValid = (current_user.id == 5 || current_user.warehouse_manager_id == 5);


      const pdfDoc = this.handleBoxCententLabel({
        shipmentId,
        fnsku,
        numberOfBox: box_qty,
        qtyInBox: case_qty,
        userName,
        id,
        shipmentName: shipment_name,
        title: name || item_name || vendortitle,
        locations: location,
        dateCreated: moment(created_at, 'MMMM DD, YYYY').format('DD/MM/YY'),
        printLocation: true,
        exp,
        isEmailValid
      });

      GetFBALabelForApi({
        stageId: id,
        noOfLabels: null,
        pdfDoc,
        shipmentId
      }).then((res) => {
        const { isDownloaded, error } = res || {};
        const { response } = error || {};
        const { data } = response || {}
        if (!isDownloaded) {
          if (data.message.includes('Unable to generate combine labels') || data.message.includes('This operation is only available on production') || data.message.includes("Related shipment doesn't have any Transport")) {
            let qtyInBox = case_qty;
            const items = [
              { fnsku, qty: qtyInBox, exp }
            ];

            mix2DLabelForTesting({
              shipmentId,
              items,
              userName,
              numberOfBox: box_qty,
              shipmentName: shipment_name,
              title: name || item_name || vendortitle,
              is2D: true,
              locations: location,
              dateCreated: moment(created_at, 'MMMM DD, YYYY').format('DD/MM/YY'),
              printLocation: true,
              isEmailValid
            });
          }
          return
        };

      })
    }


  }

  handleGetSticker = (id, stickerCount, expiryDate) => {
    const { workOrders } = this.props;
    const workOrder = workOrders.find((pending_po) => pending_po.id === id) || {};
    if (!workOrder) return;

    const { vendoritem, bundle_quantity } = workOrder;
    const { seller_sku, vendortitle } = vendoritem || {};
    const { fnsku, prepinstruction, user, item_name, item_condition } = seller_sku || {};
    const { full_name, company } = user || {};
    const { name: companyName } = company || {};

    const conditationKey = findKey(CONDITION_TYPE, ({ value }) => value == item_condition);
    const { label } = CONDITION_TYPE[conditationKey] || {};

    if (!fnsku) return;

    generateFnskuLabels({
      fnsku: fnsku,
      title: (item_name || vendortitle),
      condition: label,
      expiryDate: expiryDate ? expiryDate : 'N/A',
      packageQuantity: bundle_quantity,
      numberOfLabels: (stickerCount || 1) / bundle_quantity,
      username: full_name,
      companyName,
      prepInstruction: prepinstruction
    });
  }


  handleCheckSku = ({ node }) => {
    const { data } = node;
    const { id } = data || {};

    const { checkSKU } = this.props;

    node.data.isCheckSKULoading = true;
    this.gridApi.redrawRows({ rowNodes: [node] });
    checkSKU({ id }).then(({ workOrder }) => {
      if (workOrder) {
        node.data = workOrder;
      }

      node.data.isCheckSKULoading = false;
      this.gridApi.redrawRows({ rowNodes: [node] });
    });
  }

  handleOnCloseUploadDrawer = () => {
    this.setState({ isUploadPuctureDrawerOpen: false });
  }

  handleDeleteWorkOrder = ({ id }) => {
    const { deleteWorkOrder, getStagingInventory, getReceivings } = this.props;

    deleteWorkOrder({ id })
      .then(() => {
        getStagingInventory();
        getReceivings();
      });
  }

  handleMix2DLabel = ({ shipmentId, data }) => {
    const { getLooseItemsByShipment, openMix2DModal, setShipmentFilterForMix2DLabel, setSelectedValuesForAddToShipment } = this.props;

    setShipmentFilterForMix2DLabel({ shipmentId });
    getLooseItemsByShipment();
    openMix2DModal();
    setSelectedValuesForAddToShipment({ selectedWorkOrder: data });
  }

  handleBoxCententLabel = ({
    shipmentId,
    fnsku,
    numberOfBox,
    qtyInBox,
    userName,
    shipmentName,
    title,
    locations,
    dateCreated,
    printLocation,
    exp,
    isEmailValid
  }) => {
    if (isEmailValid) {
      const items = [
        { fnsku, qty: qtyInBox, exp }
      ];

      const pdfDoc = mix2DLabel({
        shipmentId,
        items,
        userName,
        numberOfBox,
        shipmentName,
        title,
        is2D: true,
        locations,
        dateCreated,
        printLocation,
        isEmailValid
      });

      return pdfDoc
    } else {
      const items = [
        { fnsku, qty: qtyInBox, exp }
      ];

      mix2DLabelForTesting({
        shipmentId,
        items,
        userName,
        numberOfBox,
        shipmentName,
        title,
        is2D: true,
        locations,
        dateCreated,
        printLocation,
        isEmailValid
      });
    }
  }

  handleModalOpen = ({ id, isCasePack = false, hasDetails = false, data }) => {
    const {
      getShipmentsForWorkOrder,
      resetWorkOrder,
      openAddToShipmentModal,
      setSelectedValuesForAddToShipment,
      workOrders = []
    } = this.props;

    const workOrder = workOrders.find(({ id: selectedWorkOrderId }) => id === selectedWorkOrderId);
    if (hasDetails) {
      resetWorkOrder({ stageId: id })
        .then(() => {
          getShipmentsForWorkOrder({ stageId: id });
          openAddToShipmentModal();
          setSelectedValuesForAddToShipment({ selectedWorkOrder: workOrder, isCasePack });
        });
    } else {
      getShipmentsForWorkOrder({ stageId: id });
      openAddToShipmentModal();
      setSelectedValuesForAddToShipment({ selectedWorkOrder: workOrder, isCasePack });
    }
  }

  handleAddToNewShipmentModelOpen = () => {
    const { getWarehouses, current_user } = this.props;
    const companyId = current_user && current_user.company && current_user.company.id;

    getWarehouses({ companyId });
    this.setState({ isAddToNewShipmentDrawerOpen: true });
  }

  handleAddToNewShipmentModelClose = () => {
    this.setState({ isAddToNewShipmentDrawerOpen: false });
  }
  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getStagingInventory } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getStagingInventory();
  }

  onPageChange = (pageNumber) => {
    const { getStagingInventory, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getStagingInventory();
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

  refreshGrid = () => {
    const { getStagingInventory } = this.props;
    getStagingInventory();
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;

    this.columnApi.setColumnVisible('received_quantity', false);
    this.handleOnChangeMode();
  }

  selectStageableType = (stageableType) => {
    const { setStageableType, setPageNumber, getStagingInventory } = this.props;

    setStageableType(stageableType);
    setPageNumber(1);
    getStagingInventory();
  }

  selectUser = (userId) => {
    const { setUserFilter, setPageNumber, getStagingInventory } = this.props;

    setUserFilter({ id: userId });
    setPageNumber(1);
    getStagingInventory();
  }

  setKeywordFilter = _.debounce(({ target: { value: keyword } }) => {
    const { setKeywordFilter, setPageNumber, getStagingInventory, setScanFilter } = this.props;

    if (/AMZN,PO:(\w{12}),((FNSKU:(\w{10}),QTY:\d+,*))+/.test(keyword)) {
      return this.handleSetScanFilter({ encodedString: keyword });
    }

    setKeywordFilter({ keyword });
    setScanFilter({});
    setPageNumber(1);
    getStagingInventory();
  }, 1000)

  handleSetScanFilter = ({ encodedString }) => {
    const { getStagingInventory, setScanFilter, setKeywordFilter, setPageNumber } = this.props;

    this.handleOnChangeMode(true);
    const shipmentId = encodedString
      .replace(/,((FNSKU:(\w{10}),QTY:\d+,*))+/, '')
      .split(':')[1];

    const fnskus = encodedString
      .replace(/AMZN,PO:(\w{12}),/, '')
      .split(/,QTY:\d,*/)
      .map((fnsku) => fnsku.split(':')[1])
      .filter((fnsku) => fnsku);

    setPageNumber(1);
    setScanFilter({ shipmentId, fnskus });
    setKeywordFilter({});
    getStagingInventory();
  }

  handleRemoveScanFilter = () => {
    const { setScanFilter, getStagingInventory } = this.props;
    setScanFilter({});
    getStagingInventory();
  }

  setLooseBoxFilter = (isLooseBox) => {
    const { setBoxFilter, getStagingInventory, setPageNumber } = this.props;

    setBoxFilter({ isLooseBox });
    setPageNumber(1);
    getStagingInventory();
  }

  removePoFilter = () => {
    const { setPoFilter, setPageNumber, getStagingInventory } = this.props;

    setPoFilter({});
    setPageNumber(1);
    getStagingInventory();
  }

  handleGatedPendingFilter = (type) => {
    const { setGatedFilter, setPageNumber, getStagingInventory } = this.props;

    setGatedFilter({ type });
    setPageNumber(1);
    getStagingInventory();
    this.handleOnChangeGated();
  }

  handleOnChangeMode = (isBeltMode = false) => {
    const { filters, setScanFilter, getStagingInventory } = this.props;

    [
      { id: 'beltModeActions', value: isBeltMode },
      { id: 'workorderModeActions', value: !isBeltMode }
    ]
      .forEach(({ id, value }) =>
        this.columnApi.setColumnVisible(id, value));

    this.setState({ isBeltMode });

    if (!isBeltMode) {
      const isScanFilterApplied = filters.some(({ field }) => field === 'shipment_id');
      if (isScanFilterApplied) {
        setScanFilter({});
        getStagingInventory();
      }
    }
  }

  handleOnChangeGated = () => {
    const { filters } = this.props;
    const { isBeltMode } = this.state;
    if (!isBeltMode) {
      const isScanFilterApplied = filters.some(({ field }) => field === 'shipment_id');
      if (isScanFilterApplied) {
        setScanFilter({});
        getStagingInventory();
      }
    }
  }

  setSmartKeywordFilter = _.debounce(({ target: { value } }) => {
    const { setFilter, setPageNumber, getStagingInventory } = this.props;

    setFilter({
      field: 'smart_keyword',
      value,
      operator: 'contains'
    });
    setPageNumber(1);
    getStagingInventory();
  }, 1000);



  handleExportExcel = () => {

    const { getWorkOrdersData } = this.props;

    getWorkOrdersData().then(({ payload }) => {
      const { work_orders } = payload || {};
      const s = [
        {
          headerName: 'Location',
          field: 'workable.location.row || workable.location.pallet',
          width: 190,
          cellRenderer: ({ value, data }) => {
            const { workable, location_item } = data || {};
            if (location_item) {
              const { location } = location_item || {};
              return `${location.pallet}-${location.row}`;
            }
            const { location } = workable || {};
            return `${location.pallet}-${location.row}`;
          }
        },
        {
          headerName: 'User',
          field: 'vendoritem.vendor_obj.user.full_name',
          width: 120
        },
        {
          headerName: 'Company',
          field: 'vendoritem.vendor_obj.user.comapny.name',
          width: 120,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'PO#',
          field: 'po_name',
          width: 120,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Title',
          field: 'vendoritem.seller_sku.item_name',
          width: 130,
          cellRenderer: ({ value, data }) => {
            const { vendoritem } = data || {};
            const { seller_sku, vendortitle, vendorasin } = vendoritem || {};
            const { brand } = vendorasin || {}
            return seller_sku.item_name || vendortitle || brand.name || 'N/A'
          }
        },
        {
          headerName: 'Asin',
          field: 'vendoritem.vendorasin.asin',
          width: 120,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'UPC',
          field: 'vendoritem.vendorasin.upc',
          width: 120,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Vendor Sku',
          field: 'vendoritem.vendorsku',
          width: 140,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Fnsku',
          field: 'vendoritem.seller_sku.fnsku',
          width: 140,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Quantity',
          field: 'working_quantity',
          width: 140,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
      ]

      exportAsXlsx({
        gridData: work_orders,
        columns: s,
        sheetName: 'Work_Order',
        fileName: `Work_Order_${Date.now()}`,
      })
    })
  }






  render() {
    const { pagination, total, workOrders, fetching, users = [], filters, current_user, fetchingUsers } = this.props;
    const isAdmin = current_user && (current_user.owner_worker || current_user.is_admin || current_user.is_affiliate_manager || current_user.worker_of_affiliate);

    const { isBeltMode } = this.state;
    const { pageNumber, pageSize } = pagination || {};
    const userFilterIndex = findIndex(filters, { field: 'user_id' });
    const { value } = filters[userFilterIndex] || {};

    let keywordIndex = findIndex(filters, { field: 'keyword' });
    const { value: keyword } = filters[keywordIndex] || {};
    this.searchBox && (this.searchBox.state.value = keyword);

    keywordIndex = findIndex(filters, { field: 'smart_keyword' });
    const { value: smartkeyword } = filters[keywordIndex] || {};
    this.searchBox && (this.smartSearchBox.state.value = smartkeyword);

    let subTitle = '';
    const filterIndex = findIndex(filters, { field: 'workable_id' });
    if (filterIndex !== -1 && workOrders && workOrders.length && !fetching) {
      const { workable, vendoritem } = workOrders[0] || {};
      const { pending_po_index } = workable || {};
      const { po_name } = pending_po_index || {};

      const { seller_sku } = vendoritem || {};
      const { fnsku } = seller_sku || {};

      subTitle = <Tag closable onClose={this.removePoFilter}>{`${po_name} | ${fnsku}`}</Tag>;
    }

    const isScanFilterApplied = filters.some(({ field }) => field === 'shipment_id');
    let scanFilterTag;
    if (isScanFilterApplied) {
      scanFilterTag = <Tag key={7} color="#87d068" closable onClose={this.handleRemoveScanFilter}>2D Scan Filter Applied</Tag>
    }

    const usersOptions = users.map(({ id, full_name, email }) => {
      full_name = full_name === "" || full_name === " " ? null : full_name;
      let label = email;
      if (full_name) label = `${full_name}${email}`;
      return (
        <Option key={id} value={id} label={label}>
          <div>{full_name}</div>
          <div style={{ fontSize: "13px" }}>{email}</div>
        </Option>
      );
    });

    const filtersContent = [
      {
        isVisble: !isBeltMode,
        content: (
          <Select
            key='1'
            allowClear
            getPopupContainer={trigger => trigger.parentNode}
            placeholder="Gated/Pending"
            onChange={this.handleGatedPendingFilter}
            style={{
              marginLeft: '5px',
              marginTop: '5px',
              width: '150px'
            }}>
            <Option key='only_gated'>Only Gated</Option>
            <Option key='only_pending'>Only Pending</Option>
          </Select>
        )
      },
      {
        isVisble: !isBeltMode,
        content: (
          <Select
            key='2'
            allowClear
            getPopupContainer={trigger => trigger.parentNode}
            placeholder="Select Box Type"
            onChange={this.setLooseBoxFilter}
            style={{
              marginLeft: '5px',
              marginTop: '5px',
              width: '150px'
            }}>
            <Option key='false'>Complete Box</Option>
            <Option key='true'>Loose Box</Option>
          </Select>
        )
      },
      {
        isVisble: !isBeltMode,
        content: (
          <Select
            key='3'
            allowClear
            getPopupContainer={trigger => trigger.parentNode}
            style={{ width: '200px', marginLeft: '5px', marginTop: '5px' }}
            placeholder='Select stageable type'
            onChange={this.selectStageableType}>
            <Option value='PendingPo'>Pending PO</Option>
            <Option value='LocationItem'>Internal Storage</Option>
            <Option value='FbaRemovalShipment'>Fba Removal Shipment</Option>
          </Select>
        )
      },
      {
        isVisble: isBeltMode,
        content: scanFilterTag
      },
      {
        isVisble: isAdmin,
        content: (
          <Select
            value={value}
            getPopupContainer={trigger => trigger.parentNode}
            loading={fetchingUsers}
            key='4'
            optionFilterProp='label'
            showSearch
            allowClear
            style={{ width: '200px', height: '30px', marginLeft: '5px', marginTop: '5px' }}
            placeholder='Select User'
            onChange={this.selectUser}>
            {usersOptions}
          </Select>
        )
      },
      {
        isVisble: true,
        content: (
          <Input
            key='5'
            ref={(ref) => this.searchBox = ref}
            suffix={
              <Tooltip key='5a' title="UPC/Vendor UPC/ASIN/SKU/Product Name/FNSKU/Shipment ID">
                <Icon type="question-circle" />
              </Tooltip>
            }
            onChange={(e) => {
              e.persist();
              this.setKeywordFilter(e);
            }}
            placeholder="Search/Scan 2D/Mix2D"
            style={{ width: '200px', marginLeft: '5px', marginTop: '5px' }}
          />
        )
      },
      {
        isVisble: true,
        content: (
          <Input
            suffix={
              <Tooltip title="PO#/Order ID">
                <Icon type="question-circle" />
              </Tooltip>
            }
            key='6'
            onChange={(e) => {
              e.persist();
              this.setSmartKeywordFilter(e);
            }}
            placeholder="PO#/Order ID"
            ref={(ref) => this.smartSearchBox = ref}
            style={{ width: '200px', marginLeft: '5px', marginTop: '5px' }}
          />
        )
      }
    ]

    return (
      <div id='inbound-flow-workorder' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '95px' }}
          title={
            <div>
              <div>Work Order </div>
              <Switch
                style={{ width: '160px' }}
                checkedChildren='Complete Work Order'
                unCheckedChildren='Work Order Mode'
                size='small'
                checked={isBeltMode}
                onChange={this.handleOnChangeMode}
              />
            </div>
          }
          subTitle={subTitle}
          extra={
            <div
              style={{
                marginRight: '-13px',
                display: 'flex',
                flexWrap: 'wrap',
                width: 'calc(100% - 180px)',
                float: 'right',
                justifyContent: 'flex-end'
              }}>
              {filtersContent.map(({ content, isVisble }) => isVisble && content)}
              <Tooltip title="Export as xlsx">
                <Button
                  style={{ margin: '0.5rem 0 0 0.5rem' }}
                  type="primary"
                  icon="export"
                  onClick={this.handleExportExcel}
                />
              </Tooltip>
            </div>
          }
        />
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={workOrders}
              rowHeight={30}
              enableCellTextSelection={true}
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
        <div
          style={{
            margin: '5px 10px 3px 10px',
            height: '23px',
            display: 'flex',
            flexDirection: 'row',
            float: 'right'
          }}>
          <div>
            <Pagination
              disabled={fetching}
              style={{ float: 'right', marginRight: '20px' }}
              current={pageNumber}
              defaultPageSize={pageSize}
              pageSizeOptions={['25', '50', '100']}
              showSizeChanger
              size="small"
              onShowSizeChange={this.onPageSizeChange}
              showQuickJumper
              total={total}
              onChange={this.onPageChange}
              showTotal={(total, [start, end]) => `${start} - ${end} of ${total} items`}
            />
          </div>
          <AddToStorageModal
            {...this.props}
            {...this.state}
            onClose={() => this.setState({ isModalOpen: false, selectedNode: '' })}
            handleChildInstance={this.handleChildInstance}
            onSubmitNewLocation={this.onSubmitNewLocation}
          />
          <div>
            <Button
              onClick={this.refreshGrid}
              key='2'
              type='primary'
              icon='reload'>
            </Button>
          </div>
        </div>
        <AddToShipmentModal
          {...this.state}
          {...this.props}
          handleAddToNewShipmentModelOpen={this.handleAddToNewShipmentModelOpen}
          get2dModal={(work_order) => this.get2DLabelFromShipment(work_order)}
        />
        <AddToNewShipmentDrawer
          {...this.state}
          {...this.props}
          handleAddToNewShipmentModelClose={this.handleAddToNewShipmentModelClose}
        />
        <UploadPictureDrawer
          {...this.props}
          {...this.state}
          ref={(ref) => this.UploadPictureDrawer = ref}
          onClose={this.handleOnCloseUploadDrawer}
        />
      </div>
    );
  }
}

const mapStateToProps = ({ stagingInventory, current_user }) => ({
  ...stagingInventory,
  current_user
});

const mapActionsToProps = {
  ...actions,
  openMix2DModal,
  getLooseItemsByShipment,
  getShipments,
  setShipmentFilterForMix2DLabel,
  setShipmentSelectedId,
  openShipmentDrawer,
  getShipmentItems,
  getReceivings
};

export default connect(mapStateToProps, mapActionsToProps, null, { forwardRef: true })(Grid);
