import React from 'react';
import { round, findIndex } from 'lodash';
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
import UploadPictureDrawer from './UploadPictureDrawer';

const { Option } = Select;
const { Group } = Input;

class Grid extends React.Component {
  componentDidMount() {
    const { getStagingInventory, getUsersForFilter } = this.props;
    getStagingInventory()
      .then(() => getUsersForFilter());
  }

  state = {
    isAddToNewShipmentDrawerOpen: false,
    isBoxContentModelOpen: false,
    isUploadPuctureDrawerOpen: false,
    isBeltMode: false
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
            return (value || data.workable.pending_po_index.po_name || 'N/A');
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
      headerName: 'Created at',
      field: 'created_at',
      width: 170,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      colId: 'workorderModeActions',
      headerName: 'Actions',
      pinned: 'right',
      width: 170,
      cellRendererFramework: ({ data }) => {
        const {
          id,
          loose_box: looseBox,
          vendoritem,
          box_qty,
          case_qty,
          work_order_detail,
          inbound_shipment_item,
          printed_labels_count
        } = data;
        const { seller_sku, full_name: userName, vendorasin, vendortitle } = vendoritem || {};
        const { fnsku, item_name } = seller_sku || {};
        const hasDetails = work_order_detail != null;
        const { small_image, name } = vendorasin || {};

        const { inbound_shipment } = inbound_shipment_item || {};
        const { shipment_id: shipmentId, shipment_name, locations, created_at } = inbound_shipment || {};
        const maxLabels = box_qty - printed_labels_count;
        let userBoxQty = maxLabels;
        let printLocation = true;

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

        const { GetFBALabel, getStagingInventory } = this.props;

        const popover2D = () => (
          <Popover
            placement="left"
            title="2D Label"
            trigger="click"
            content={
              <div>
                <Checkbox
                  defaultChecked={printLocation}
                  onChange={({ target: { checked } }) => printLocation = checked}
                  style={{ marginBottom: '5px', fontWeight: 'normal' }}>
                  Print Location on Label
                </Checkbox>
                <div style={{ display: 'flex', flexDirection: 'row' }}>
                  <div>
                    <span
                      style={{
                        marginRight: '5px',
                        position: 'relative',
                        top: '3px'
                      }}>
                      Number of Labels
                    </span>
                  </div>
                  <div>
                    <Group compact>
                      <InputNumber
                        autoFocus={true}
                        min={1}
                        max={maxLabels}
                        onChange={(qty) => userBoxQty = qty}
                        defaultValue={maxLabels}
                        size="small"
                        style={{ width: '60px' }}
                      />
                      <Button
                        type='primary'
                        disabled={printed_labels_count == box_qty}
                        onClick={() => {
                          this.handleBoxCententLabel({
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
                            printLocation
                          });

                          GetFBALabel({
                            stageId: id,
                            noOfLabels: userBoxQty
                          }).then(({ isDownloaded }) => {
                            if (!isDownloaded) return;
                            getStagingInventory();
                          });
                        }}
                        size="small">
                        Get
                      </Button>
                    </Group>
                  </div>
                  <div>
                    <Button
                      type='primary'
                      style={{ marginLeft: '10px' }}
                      onClick={() => {
                        this.handleBoxCententLabel({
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
                          printLocation
                        });

                        GetFBALabel({
                          stageId: id,
                          noOfLabels: null
                        }).then(({ isDownloaded }) => {
                          if (!isDownloaded) return;
                          getStagingInventory();
                        });
                      }}
                      size="small">
                      Get All
                    </Button>
                  </div>
                </div>
              </div>
            }>
            <Tooltip title='2D Label'>
              <Button
                disabled={!shipmentId || looseBox}
                style={{ width: 35, marginRight: 5 }}
                size='small'>
                2D
                </Button>
            </Tooltip>
          </Popover>
        );

        return (
          <div>
            <Popconfirm
              disabled={true}
              placement="left"
              title="Please select the type of shipment you want to create?"
              onCancel={() => this.handleModalOpen({ id, hasDetails })}
              onConfirm={() => this.handleModalOpen({ id, isCasePack: true, hasDetails })}
              icon={
                <Icon type="question-circle" />
              }
              okText="Case Pack"
              cancelText="Loose Pack">
              <Tooltip title='Add to Shipment'>
                <Button
                  disabled={shipmentId}
                  onClick={() => this.handleModalOpen({ id, hasDetails, isCasePack: false })}
                  style={{ width: 35, marginRight: 5 }}
                  size='small'>
                  <Icon type='car' />
                </Button>
              </Tooltip>
            </Popconfirm>

            {
              !shipmentId || looseBox
                ? (
                  <Tooltip title='2D Label'>
                    <Button
                      disabled={!shipmentId || looseBox}
                      style={{ width: 35, marginRight: 5 }}
                      size='small'>
                      2D
                    </Button>
                  </Tooltip>
                )
                : popover2D()
            }

            <Tooltip title='Mix 2D Label'>
              <Button
                disabled={!shipmentId || !looseBox}
                onClick={() => this.handleMix2DLabel({ shipmentId, data })}
                style={{ width: 35, marginRight: 5 }}
                size='small'>
                <Icon type='barcode' />
              </Button>
            </Tooltip>

            <Popconfirm
              placement="left"
              disabled={!shipmentId}
              title="This product is already added to a shipment. Are you sure you want to remove it from the shipment?"
              onConfirm={() => this.handleDeleteWorkOrder({ id })}
              okText='Delete'
              okButtonProps={{
                type: 'danger',
                style: {
                  backgroundColor: '#f5222d',
                  color: '#fff'
                }
              }}>
              <Tooltip title='Delete'>
                <Button
                  type='danger'
                  style={{
                    width: 35,
                    marginRight: 5
                  }}
                  icon='delete'
                  size='small'
                  onClick={() => shipmentId ? null : this.handleDeleteWorkOrder({ id })}
                />
              </Tooltip>
            </Popconfirm>
          </div>
        );
      }
    }, {
      colId: 'beltModeActions',
      headerName: 'Actions',
      pinned: 'right',
      width: 85,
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
    }, {
      colId: 'gatedActions',
      headerName: 'Actions',
      pinned: 'right',
      width: 100,
      cellRendererFramework: ({ node }) => {
        const { setSelectedValuesForAddToShipment } = this.props;

        const { data } = node;
        const { isCheckSKULoading, images } = data;
        return (
          <div>
            <Tooltip title='Upload Pictures'>
              <Button
                style={{
                  width: 35,
                  marginRight: 5
                }}
                icon='upload'
                size='small'
                onClick={() => {
                  this.setState({ isUploadPuctureDrawerOpen: true });
                  this.UploadPictureDrawer.setState({ urls: images });
                  setSelectedValuesForAddToShipment({ selectedWorkOrder: data });
                }}
              />
            </Tooltip>

            <Tooltip title={isCheckSKULoading ? 'Checking...' : 'ReCheck SKU'}>
              <Button
                style={{
                  width: 35,
                  marginRight: 5
                }}
                icon={isCheckSKULoading ? 'loading' : 'sync'}
                size='small'
                onClick={() => this.handleCheckSku({ node })}
              />
            </Tooltip>
          </div>
        )
      }
    }
  ];

  handleCheckSku = ({ node }) => {
    const { data } = node;
    const { id } = data || {};

    const { checkSKU } = this.props;

    node.data.isCheckSKULoading = true;
    this.gridApi.redrawRows({ rowNodes: [node]});
    checkSKU({ id }).then(({ workOrder }) => {
      if (workOrder) {
        node.data = workOrder;
      }

      node.data.isCheckSKULoading = false;
      this.gridApi.redrawRows({ rowNodes: [node]});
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
    printLocation
  }) => {
    const items = [
      { fnsku, qty: qtyInBox }
    ];

    mix2DLabel({
      shipmentId,
      items,
      userName,
      numberOfBox,
      shipmentName,
      title,
      is2D: true,
      locations,
      dateCreated,
      printLocation
    });
  }

  handleModalOpen = ({ id, isCasePack = false, hasDetails = false }) => {
    const {
      getShipmentsForWorkOrder,
      setCasePackFilter,
      resetWorkOrder,
      openAddToShipmentModal,
      setSelectedValuesForAddToShipment,
      workOrders = []
    } = this.props;

    const workOrder = workOrders.find(({ id: selectedWorkOrderId }) => id === selectedWorkOrderId);
    if (hasDetails) {
      resetWorkOrder({ stageId: id })
        .then(() => {
          // setCasePackFilter({ isCasePack });
          getShipmentsForWorkOrder({ stageId: id });
          openAddToShipmentModal();
          setSelectedValuesForAddToShipment({ selectedWorkOrder: workOrder, isCasePack });
        });
    } else {
      // setCasePackFilter({ isCasePack });
      getShipmentsForWorkOrder({ stageId: id });
      openAddToShipmentModal();
      setSelectedValuesForAddToShipment({ selectedWorkOrder: workOrder, isCasePack });
    }
  }

  handleAddToNewShipmentModelOpen = () => {
    const { getWarehouses, selectedWorkOrder } = this.props;

    const { workable } = selectedWorkOrder || {};
    const { pending_po_index } = workable || {};
    const { vendor } = pending_po_index || {};
    const { user } = vendor || {};

    const companyId = user && user.company && user.company.id;

    console.log('Company ID: ', companyId);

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
  }, 500)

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

  handleGatedFilter = ({ target: { checked } }) => {
    const { setGatedFilter, setPageNumber, getStagingInventory } = this.props;

    setGatedFilter({ isGated: checked ? checked : null });
    setPageNumber(1);
    getStagingInventory();
    this.handleOnChangeGated(checked);
  }

  handleOnChangeMode = (isBeltMode = false) => {
    const { setScanFilter, getStagingInventory, filters } = this.props;
    [
      { id: 'beltModeActions', value: isBeltMode },
      { id: 'workorderModeActions', value: !isBeltMode },
      { id: 'gatedActions', value: false }
    ]
      .forEach(({ id, value }) =>
        this.columnApi.setColumnVisible(id, value));
  }

  handleOnChangeGated = (isGated = false) => {
    [
      { id: 'beltModeActions', value: false },
      { id: 'workorderModeActions', value: !isGated },
      { id: 'gatedActions', value: isGated }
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

  setSmartKeywordFilter = _.debounce(({ target: { value }}) => {
    const { setFilter, setPageNumber, getStagingInventory } = this.props;

    setFilter({
      field: 'smart_keyword',
      value,
      operator: 'contains'
    });
    setPageNumber(1);
    getStagingInventory();
  }, 500)

  render() {
    const { pagination, total, workOrders, fetching, users = [], filters, current_user } = this.props;
    const isAdmin = current_user && (current_user.owner_worker || current_user.is_admin);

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
      scanFilterTag = <Tag key={6} color="#87d068" closable onClose={this.handleRemoveScanFilter}>2D Scan Filter Applied</Tag>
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
          <Checkbox
            onChange={this.handleGatedFilter}
            key='1'>
            Only Gated
          </Checkbox>
        )
      },
      {
        isVisble: !isBeltMode,
        content: (
          <Select
            key='2'
            disabled={fetching}
            allowClear
            placeholder="Select Box Type"
            onChange={this.setLooseBoxFilter}
            style={{
              marginLeft: '5px',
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
            disabled={fetching}
            allowClear
            style={{ width: '200px' }}
            placeholder='Select stageable type'
            onChange={this.selectStageableType}>
            <Option value='PendingPo'>Pending PO</Option>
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
            disabled={fetching}
            key='4'
            optionFilterProp='label'
            showSearch
            allowClear
            style={{ width: '200px', height: '30px' }}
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
              <Tooltip key='1' title="UPC/ASIN/SKU/Product Name/FNSKU/Shipment ID">
                <Icon type="question-circle" />
              </Tooltip>
            }
            onChange={(e) => {
              e.persist();
              this.setKeywordFilter(e);
            }}
            placeholder="Search/Scan 2D/Mix2D"
            style={{ width: '200px', marginLeft: '5px' }}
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
            style={{ width: '200px', marginLeft: '5px' }}
          />
        )
      }
    ]

    return (
      <div id='inbound-flow-workorder' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '65px' }}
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
          extra={filtersContent.map(({ content, isVisble }) => isVisble && content)}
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
              showTotal={(total, [start, end]) => `${start}-${end} of ${total} items`}
            />
          </div>
          <div>
            <Button
              disabled={fetching}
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
