import React from 'react';
import DimensionModal from './DimensionModal';
import { Spin, Tooltip, Popconfirm, Pagination, Icon, PageHeader, Input, Tag, Select, Button, InputNumber, Popover, DatePicker, Checkbox } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { findKey } from 'lodash';
import { connect } from 'react-redux';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faWarehouse } from "@fortawesome/free-solid-svg-icons";

import * as actions from '../../../actions/inboundFlow/inboundFlow';
import {
  getStagingInventory,
  setPoFilter,
  setPageNumber,
  openAddToShipmentModal,
  setSelectedValuesForAddToShipment,
  getShipmentsForWorkOrder,
  setCasePackFilter,
  setUserFilterForWorkOrderFromReceiving,
  setKeywordFilter as setKeywordFilterWorkorder,
  setScanFilter,
  setFilter as setWorkOrderFilter
} from '../../../actions/stagingInventory';

import {
  setUserFilterFromReceiving,
  getShipments, setPageNumber as setPageForShipment,
  setKeywordFilter as setKeywordFilterShipment,
  setFilter as setShipmentFilter
} from '../../../actions/inboundFlow/shipment';

import thirtyUpLabels from '../../../../utils/utils';
import zebraLabels from '../../../../utils/zebraLabels';

import { CONDITION_TYPE } from '../../../constants/products';
import ReceiveModal from './ReceiveModal';
import InternalStorageModal from './InternalStorageModal';

const { Option } = Select;
const { Group } = Input;
library.add(faWarehouse);

class Grid extends React.Component {
  componentDidMount() {
    const { getUsers, getCompanies, getReceivings } = this.props;
    getReceivings();
    getUsers();
    getCompanies();
  }

  componentWillReceiveProps(nextProps) {
    const { newReceived, updatePackcount } = nextProps;
    const { selectedNode } = this.state;
    const { getStagingInventory, setPoFilter, setWorkOrderPage, setIsUpdatedPackcountToFalse } = this.props;
    const { fetching, newPackcountReceived } = updatePackcount || {};

    if (newReceived) {
      // const { pending_po: pendingPo } = newReceived;
      const pendingPo = newReceived;
      const { id } = pendingPo || {};
      selectedNode.data = newReceived;
      this.gridApi.redrawRows({
        rowNodes: [selectedNode]
      });

      selectedNode.setSelected(true);
      this.setState({ selectedNode: '' });

      setPoFilter({ id });
      setWorkOrderPage(1);
      getStagingInventory();
    }

    if (newPackcountReceived && Object.keys(newPackcountReceived).length) {
      setIsUpdatedPackcountToFalse();
      selectedNode.data = newPackcountReceived;
      this.gridApi.redrawRows({
        rowNodes: [selectedNode]
      });
    }
  }

  state = {
    isModalOpen: false,
    selectedId: '',
    selectedNode: '',
    isInternalStorageModalOpen: false,
    showDimensionModal: false,
    vendorItemId: null
  }

  columnDefinitions = [{
    headerName: '',
    field: '',
    menuTabs: [],
    pinned: true,
    width: 40,
    checkboxSelection: true,
    sortable: false,
  }, {
    headerName: 'User',
    field: 'vendoritem.seller_sku.user.full_name',
    width: 130,
    sortable: true,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Missing',
    field: 'missing',
    width: 85,
    sortable: true,
  }, {
    headerName: 'PO#',
    field: 'pending_po_index.po_code',
    width: 110,
    cellRenderer: ({ value, data }) => {
      // const po_name = data.pending_po.pending_po_index.po_name;
      const po_name = data.pending_po_index.po_name;

      return (value || po_name || 'N/A');
    }
  }, {
    headerName: 'Customer Code',
    field: 'pending_po_index.customer_code',
    width: 170,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Order ID',
    field: 'pending_po_index.order_id',
    width: 170,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Date Created',
    field: 'created_at',
    width: 130,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Title',
    field: 'vendoritem.vendorasin.name',
    width: 180,
    cellRenderer: ({ value, data }) => {
      // const { pending_po } = data || {};
      // const { vendoritem } = pending_po || {};
      const { vendoritem } = data || {};
      const { seller_sku, vendortitle } = vendoritem || {};
      const { item_name } = seller_sku || {};
      return (item_name || vendortitle || value || 'N/A');
    }
  }, {
    headerName: 'ASIN',
    field: 'vendoritem.asin',
    width: 110,
    cellRendererFramework: ({ value }) =>
      <a href={`https://www.amazon.com/gp/product/${value}`} target="_blank">{value}</a>
  }, {
    headerName: 'Vendor',
    field: 'vendoritem.vendor.name',
    width: 80,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Vendor SKU',
    field: 'vendoritem.vendorsku',
    width: 150,
    sortable: true,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Seller SKU',
    field: 'vendoritem.seller_sku.sku',
    width: 150,
    sortable: true,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'SKU Status',
    field: 'vendoritem.seller_sku.sku_status',
    width: 100,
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
    headerName: 'FNSKU',
    field: 'vendoritem.seller_sku.fnsku',
    width: 160,
    sortable: true
  }, {
    headerName: 'UPC',
    field: 'vendoritem.vendorasin.upc',
    width: 160,
    sortable: true,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Vendor UPC',
    field: 'vendoritem.upc',
    width: 160,
    sortable: true,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Received',
    field: 'received_quantity',
    width: 100,
    sortable: true
  }, {
    headerName: 'Buy Qty',
    field: 'order_quantity',
    width: 100,
    sortable: true
  }, {
    headerName: 'Damage',
    field: 'damaged_qty',
    width: 100,
    sortable: true
  }, {
    headerName: 'Bundle Quantity',
    field: 'bundle_quantity',
    width: 150,
    sortable: true
  }, {
    headerName: 'Prep Instruction',
    field: 'vendoritem.seller_sku.prepinstruction',
    width: 150,
    cellRenderer: ({ value }) => value || 'N/A'
  },
  {
    headerName: 'Dimension Status',
    field: 'vendoritem.vendorasin.dm_status',
    width: 150,
    cellRendererFramework: ({ value }) => {
      if (value == null) {
        return <div>N/A</div>
      } else if (value == 'Pending') {
        return <Tag color="red">{value}</Tag>
      } else {
        return <Tag color="green">{value}</Tag>
      }

    }
  },
  {
    headerName: 'Dimension Message',
    field: 'vendoritem.vendorasin.dm_message',
    width: 170,
    cellRendererFramework: ({ value }) => (value ? <div>{value}</div> : <div>N/A</div>)
  },
  {
    headerName: 'Package Length',
    field: 'vendoritem.vendorasin.packagelength',
    width: 150,
    cellRenderer: ({ value }) => value ? `${value} in` : 'N/A'
  },
  {
    headerName: 'Package Width',
    field: 'vendoritem.vendorasin.packagewidth',
    width: 150,
    cellRenderer: ({ value }) => value ? `${value} in` : 'N/A'
  },
  {
    headerName: 'Package Height',
    field: 'vendoritem.vendorasin.packageheight',
    width: 150,
    cellRenderer: ({ value }) => value ? `${value} in` : 'N/A'
  },
  {
    headerName: 'Package Weight',
    field: 'vendoritem.vendorasin.packageweight',
    width: 150,
    cellRenderer: ({ value }) => value ? `${value} lb` : 'N/A'
  },
  {
    colId: 'allActions',
    headerName: 'Actions',
    pinned: 'right',
    width: 220,
    cellRendererFramework: ({ node, data }) => {
      const { checkSku } = this.props;
      // const { pending_po } = data;
      // const { id, vendoritem, bundle_quantity } = pending_po || {};
      const { pending_po } = data || {};
      const { id, vendoritem, bundle_quantity } = data || {};
      const { seller_sku, id: vendorItemId, vendorasin } = vendoritem || {};
      const { dm_status, packagelength, packagewidth, packageheight, packageweight } = vendorasin || {};
      const { fnsku } = seller_sku || {};

      let expiryDate;
      let qty = 1;
      let isAdditional = true;
      return (
        <div>
          <Group compact>
            <Tooltip
              title='Receive'>
              <Button
                style={{ width: 35 }}
                onClick={() => this.handleModalOpen({ id, node, packcount: bundle_quantity ? bundle_quantity : 1 })}
                size='small'>
                <Icon type='inbox' />
              </Button>
            </Tooltip>

            <Tooltip title='Verify Gated'>
              <Button
                style={{ width: 35 }}
                onClick={() => checkSku({ id: id ? id : pending_po?.id })}
                size='small'>
                <Icon type="sync" />
              </Button>
            </Tooltip>

            <Popconfirm
              placement="left"
              title='Do you want to complete'
              onConfirm={() => this.handleComplete({ node })}
              okText="Yes"
              cancelText="No">
              <Tooltip title='Complete'>
                <Button
                  style={{ width: 35 }}
                  icon='check'
                  size='small'
                />
              </Tooltip>
            </Popconfirm>

            <Popover
              placement="left"
              trigger="click"
              content={
                <div>
                  <span style={{ marginRight: '10px' }}>Number of Stickers</span>
                  <InputNumber
                    autoFocus={true}
                    min={1}
                    size="small"
                    defaultValue={qty}
                    onChange={(noOfLabel) => qty = noOfLabel}
                    style={{ width: '50px' }}
                  />
                  <DatePicker
                    size='small'
                    placeholder='Expiry date(optional)'
                    format='LL'
                    onChange={(date) => expiryDate = date}
                    style={{
                      marginLeft: '8px',
                      marginTop: '-1px'
                    }}
                  />
                  <Popover
                    placement="bottom"
                    trigger="click"
                    content={
                      <Group>
                        <Button
                          style={{ marginRight: '0.2rem' }}
                          size="small"
                          type="primary"
                          onClick={() => this.handleGetSticker(id, qty, expiryDate, 'zebra', isAdditional)}
                        >
                          Zebra Labels
                        </Button>
                        <Button
                          size="small"
                          type="primary"
                          onClick={() => this.handleGetSticker(id, qty, expiryDate, '30 Up Labels', isAdditional)}
                        >
                          30 Up labels
                        </Button>
                      </Group>
                    }
                  >
                    <Button
                      type='primary'
                      disabled={!fnsku}
                      icon='download'
                      style={{
                        marginLeft: '8px',
                        marginTop: '-1px'
                      }}
                      size="small" />

                  </Popover>
                </div>
              }>
              <Tooltip
                title={
                  fnsku
                    ? 'Print Additional Units'
                    : 'FNSKU Missing...!'
                }>
                <Button
                  disabled={!fnsku}
                  style={{ width: 35 }}
                  size='small'>
                  <Icon type='barcode' />
                </Button>
              </Tooltip>
            </Popover>
            <Tooltip title={dm_status == 'Pending' ? 'Previous dimension submission is in progress' : "Add Dimensions"}>
              <Button
                disabled={dm_status == 'Pending' || (packagelength && packagewidth && packageheight && packageweight)}
                style={{ width: 35 }}
                size="small"
                onClick={() => this.setState({ showDimensionModal: true, vendorItemId })}
              >
                <Icon type="edit" />
              </Button>
            </Tooltip>
          </Group>
        </div>
      );
    }
  }, {
    colId: 'completedActions',
    headerName: 'Actions',
    pinned: 'right',
    width: 90,
    cellRendererFramework: ({ node, data }) => {
      const { markAsIncomplete, getReceivings } = this.props;
      // const { pending_po } = data;
      // const { id, vendoritem, bundle_quantity } = pending_po || {};
      const { id, vendoritem, bundle_quantity } = data || {};
      const { seller_sku } = vendoritem || {};
      const { fnsku } = seller_sku || {};

      let expiryDate;
      let qty = 1;
      let isAdditional = true;
      return (
        <div>
          <Group compact>
            <Popconfirm
              placement="left"
              title='Do you want to mark as incomplete'
              onConfirm={() => markAsIncomplete({ id }).then(() => getReceivings())}
              okText="Yes"
              cancelText="No">
              <Tooltip title='Mark as Incomplete'>
                <Button
                  style={{ width: 35 }}
                  icon='rollback'
                  size='small'
                />
              </Tooltip>
            </Popconfirm>

            <Popover
              placement="left"
              trigger="click"
              content={
                <div>
                  <span style={{ marginRight: '10px' }}>Number of Stickers</span>
                  <InputNumber
                    autoFocus={true}
                    min={1}
                    size="small"
                    defaultValue={qty}
                    onChange={(noOfLabel) => qty = noOfLabel}
                    style={{ width: '50px' }}
                  />
                  <DatePicker
                    size='small'
                    placeholder='Expiry date(optional)'
                    format='LL'
                    onChange={(date) => expiryDate = date}
                    style={{
                      marginLeft: '8px',
                      marginTop: '-1px'
                    }}
                  />
                  <Popover
                    placement="bottom"
                    trigger="click"
                    content={
                      <Group>
                        <Button
                          style={{ marginRight: '0.2rem' }}
                          size="small"
                          type="primary"
                          onClick={() => this.handleGetSticker(id, qty, expiryDate, 'zebra', isAdditional)}
                        >
                          Zebra Labels
                        </Button>
                        <Button
                          size="small"
                          type="primary"
                          onClick={() => this.handleGetSticker(id, qty, expiryDate, '30 Up Labels', isAdditional)}
                        >
                          30 Up labels
                        </Button>
                      </Group>
                    }
                  >
                    <Button
                      type='primary'
                      disabled={!fnsku}
                      icon='download'
                      style={{
                        marginLeft: '8px',
                        marginTop: '-1px'
                      }}
                      size="small" />

                  </Popover>
                </div>
              }>
              <Tooltip
                title={
                  fnsku
                    ? 'Print Additional Units'
                    : 'FNSKU Missing...!'
                }>
                <Button
                  disabled={!fnsku}
                  style={{ width: 35 }}
                  size='small'>
                  <Icon type='barcode' />
                </Button>
              </Tooltip>
            </Popover>
          </Group>
        </div>
      );
    }
  }
  ];

  handleComplete = ({ node }) => {
    const { complete, getReceivings } = this.props;
    const { data } = node;
    // const { pending_po } = data || {};
    // const { id } = pending_po || {};
    const { id } = data || {};

    complete({ id }).then(({ isCompleted }) => {
      if (!isCompleted) return;
      getReceivings();
    });
  }

  handleChildInstance = ({ instance }) => {
    this.receiveModal = instance;
  }

  handleModalOpen = ({ id, node }) => {
    const { checkSku, getLocations } = this.props;
    const { data } = node || {};
    const { pending_po } = data || {}

    checkSku({ id: id ? id : pending_po?.id }).then(({ pendingPo }) => {
      if (!pendingPo) return;

      // node.data.pending_po = pendingPo;
      node.data = pendingPo;
      this.gridApi.refreshCells({
        rowNodes: [node],
        force: true,
        suppressFlash: true
      });

      const { vendoritem } = pendingPo;
      const { seller_sku } = vendoritem || {};
      const { user_id } = seller_sku || {};

      getLocations({ userId: user_id })

      this.setState({
        isModalOpen: true,
        selectedId: id,
        selectedNode: node
      });
    });
  }

  handleModalClose = () => {
    this.setState({
      isModalOpen: false,
      selectedNode: '',
      selectedId: ''
    });
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getReceivings } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getReceivings();
  }

  onPageChange = (pageNumber) => {
    const { getReceivings, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getReceivings();
  }

  onSortChange = (params) => {
    const { setSortOptions, getReceivings } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getReceivings();
  }

  refreshGrid = () => {
    const { getReceivings } = this.props;
    getReceivings();
  }

  handleGetSticker = (id, stickerCount, expiryDate, labelType, isAdditional) => {
    const { receiving } = this.props;
    // const { pending_po } = receiving.find(({ pending_po }) => pending_po.id === id) || {};
    // if (!pending_po) return;
    const pending_po_obj = receiving.find((pending_po) => pending_po.id === id) || {};

    if (!pending_po_obj) return;

    const { vendoritem, bundle_quantity } = pending_po_obj;
    const { seller_sku, title } = vendoritem || {};
    const { fnsku, prepinstruction, user, item_name, item_condition } = seller_sku || {};
    const { full_name, company } = user || {};
    const { name: companyName } = company || {};

    const conditationKey = findKey(CONDITION_TYPE, ({ value }) => value == item_condition);
    const { label } = CONDITION_TYPE[conditationKey] || {};

    if (!fnsku) return;

    if (labelType?.includes('30 Up Labels')) {
      thirtyUpLabels({
        fnsku: fnsku,
        title: (item_name || title),
        condition: label,
        expiryDate: expiryDate ? expiryDate.format('MM-DD-YYYY') : 'N/A',
        packageQuantity: bundle_quantity,
        numberOfLabels: isAdditional ? stickerCount : (stickerCount || 1) / bundle_quantity,
        username: full_name,
        companyName,
        prepInstruction: prepinstruction
      });
    } else {
      zebraLabels({
        fnsku: fnsku,
        title: (item_name || title),
        condition: label,
        expiryDate: expiryDate ? expiryDate.format('MM-DD-YYYY') : 'N/A',
        packageQuantity: bundle_quantity,
        numberOfLabels: isAdditional ? stickerCount : (stickerCount || 1) / bundle_quantity,
        username: full_name,
        companyName,
        prepInstruction: prepinstruction
      });
    }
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

    [
      { id: 'allActions', value: true },
      { id: 'completedActions', value: false }
    ]
      .forEach(({ id, value }) =>
        this.columnApi.setColumnVisible(id, value));
  }

  setKeywordFilter = _.debounce(({ target: { value } }) => {
    const { setKeywordFilter, setPageNumber, getReceivings, setKeywordFilterWorkorder, getStagingInventory, setWorkOrderPage, setKeywordFilterShipment, getShipments, setPageForShipment, setScanFilter } = this.props;
    const keyword = value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getReceivings();

    setScanFilter({});
    setKeywordFilterWorkorder({ keyword });
    setWorkOrderPage(1);
    getStagingInventory();

    setKeywordFilterShipment(keyword);
    setPageForShipment(1);
    getShipments();
  }, 500)

  setSmartKeywordFilter = _.debounce(({ target: { value } }) => {
    const { setFilter, setPageNumber, getReceivings, setWorkOrderFilter, getStagingInventory, setWorkOrderPage, setShipmentFilter, getShipments, setPageForShipment } = this.props;
    const keyword = value;

    setFilter({
      field: 'smart_keyword',
      value,
      operator: 'contains'
    });
    setPageNumber(1);
    getReceivings();

    setWorkOrderFilter({
      field: 'smart_keyword',
      value,
      operator: 'contains'
    });
    setWorkOrderPage(1);
    getStagingInventory();

    setShipmentFilter({
      field: 'smart_keyword',
      value,
      operator: 'contains'
    });
    setPageForShipment(1);
    getShipments();
  }, 500)

  selectUserFilter = (userId) => {
    const {
      setUserFilter,
      setPageNumber,
      getReceivings,
      users = [],
      setUserFilterFromReceiving,
      getShipments,
      setUserFilterForWorkOrderFromReceiving,
      getStagingInventory,
      setWorkOrderPage,
      setPageForShipment,
      setPoFilter
    } = this.props;
    const user = users.find(({ id }) => id == userId) || {};

    setUserFilter(Number(userId));
    setPageNumber(1);
    getReceivings();

    setUserFilterFromReceiving({ user });
    getShipments();
    setPageForShipment(1);

    setUserFilterForWorkOrderFromReceiving({ user });
    setWorkOrderPage(1);
    setPoFilter({});
    getStagingInventory();
  }

  selectCompanyFilter = (companyId) => {
    const { setCompanyFilter, setPageNumber, getReceivings } = this.props;

    setCompanyFilter(Number(companyId));
    setPageNumber(1);
    getReceivings();
  }

  handleRowSelected = () => {
    const { setPoFilter, getStagingInventory, setWorkOrderPage } = this.props;

    const rows = this.gridApi.getSelectedRows();
    const data = rows[0] || {};
    // const { pending_po: pendingPo } = data;
    // const { id } = pendingPo || {};
    const { id } = data || {};

    setPoFilter({ id });
    setWorkOrderPage(1);
    getStagingInventory();
  }

  handleSetFilterCompleted = ({ target: { checked } }) => {
    const { setFilter, getReceivings, setPageNumber } = this.props;
    [
      { id: 'allActions', value: !checked },
      { id: 'completedActions', value: checked }
    ]
      .forEach(({ id, value }) =>
        this.columnApi.setColumnVisible(id, value));

    setFilter({
      field: 'only_completed',
      value: checked,
      operator: 'equal'
    });
    setPageNumber(1);
    getReceivings();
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
  closeDimensionModel = () => {
    this.setState({ showDimensionModal: false })
  }

  render() {
    const {
      users,
      fetchingUsers,
      pagination,
      total,
      receiving,
      fetching,
      fetchingCompanies,
      companies = [],
      current_user,
      getVendors,
      getLocations,
      internalStorage,
      addIntoInternalStorage,
      getReceivings
    } = this.props;
    const isAdmin = current_user && (current_user.owner_worker || current_user.is_admin || current_user.is_affiliate_manager || current_user.worker_of_affiliate);

    const { isInternalStorageModalOpen } = this.state;
    const CompanyOptions = companies.map(({ id, name }) => <Option key={id}>{name}</Option>)

    const usersList = users.map(({ id, full_name, email }) => {
      full_name = ((full_name === '' || full_name === ' ') ? null : full_name);
      let label = email;
      if (full_name) label = `${full_name}${email}`;
      return (
        <Option key={id} value={id} label={label}>
          <div>{full_name}</div>
          <div style={{ fontSize: "13px" }}>{email}</div>
        </Option>
      );
    });

    const {
      fetchingVendors,
      fetchingLocations,
      vendors,
      locations,
      fetchingNewLocation,
      fetchingNewStorage
    } = internalStorage || {};

    return (
      <div id='inbound-flow-receiving' style={{ height: '100%' }}>
        <PageHeader
          style={{ height: '85px' }}
          title={
            <div>
              <div>Receiving</div>
              <Checkbox
                onChange={this.handleSetFilterCompleted}
                style={{ marginTop: '10px' }}>
                Only Completed
              </Checkbox>
            </div>
          }
          extra={
            <div style={{ marginRight: '-13px' }}>
              {
                isAdmin
                && (
                  <Select
                    key='2'
                    maxTagTextLength={10}
                    getPopupContainer={trigger => trigger.parentNode}
                    showSearch
                    allowClear
                    optionFilterProp="label"
                    style={{
                      width: '200px',
                      marginRight: 10,
                      height: '30px'
                    }}
                    placeholder='Search by Users'
                    onChange={this.selectUserFilter}>
                    {usersList && usersList}
                  </Select>
                )
              }
              <Input
                suffix={
                  <Tooltip title="UPC/Vendor UPC/ASIN/SKU/Product Name/Customer Code">
                    <Icon type="question-circle" />
                  </Tooltip>
                }
                key='3'
                onChange={(e) => {
                  e.persist();
                  this.setKeywordFilter(e);
                }}
                placeholder="Search"
                style={{ width: '200px' }}
              />
              <Tooltip title='Add to Internal Storage'>
                <Button
                  style={{ marginLeft: '5px' }}
                  onClick={() => this.setState({ isInternalStorageModalOpen: true })}
                  type='primary'>
                  <FontAwesomeIcon
                    icon='warehouse'
                  />
                </Button>
              </Tooltip>
              <div style={{ marginTop: '5px' }}>
                <div style={{ float: 'right' }}>
                  {
                    isAdmin
                    && (
                      <Select
                        key='1'
                        loading={fetchingCompanies}
                        getPopupContainer={trigger => trigger.parentNode}
                        maxTagTextLength={10}
                        showSearch
                        loading={fetchingCompanies}
                        allowClear
                        optionFilterProp='children'
                        style={{ width: '200px', marginRight: 5 }}
                        placeholder='Search by Company'
                        onChange={this.selectCompanyFilter}>
                        {CompanyOptions}
                      </Select>
                    )
                  }
                  <Input
                    suffix={
                      <Tooltip title="PO#/Order ID">
                        <Icon type="question-circle" />
                      </Tooltip>
                    }
                    key='4'
                    onChange={(e) => {
                      e.persist();
                      this.setSmartKeywordFilter(e);
                    }}
                    placeholder="PO#/Order ID"
                    style={{ width: '200px' }}
                  />

                </div>
              </div>
            </div>
          }>
        </PageHeader>
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              rowSelection='single'
              onGridReady={this.gridReady}
              deltaRowDataMode={true}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={receiving}
              rowHeight={30}
              enableCellTextSelection={true}
              onRowSelected={this.handleRowSelected}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              defaultColDef={this.defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
            />
          </div>
        </Spin>
        <div
          style={{
            margin: '10px 10px 3px 10px',
            height: '23px',
            display: 'flex',
            flexDirection: 'row',
            float: 'right'
          }}>
          <div>
            <Pagination
              disabled={fetching}
              style={{ float: 'right', marginRight: '20px' }}
              current={pagination.pageNumber}
              disabled={fetching}
              defaultPageSize={pagination.pageSize}
              pageSizeOptions={['25', '50', '100']}
              size='small'
              onShowSizeChange={this.onPageSizeChange}
              total={total}
              onChange={this.onPageChange}
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
            />
          </div>
          <div>
            <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
          </div>
        </div>

        <ReceiveModal
          {...this.props}
          {...this.state}
          onClose={this.handleModalClose}
          getSticker={this.handleGetSticker}
          handleChildInstance={this.handleChildInstance}
          onSubmitNewLocation={this.onSubmitNewLocation}
          loadingNewLocation={fetchingNewLocation}
        />

        <InternalStorageModal
          isVisible={isInternalStorageModalOpen}
          onClose={() => this.setState({ isInternalStorageModalOpen: false })}
          users={users}
          onChangeUser={(userId) => {
            getVendors({ userId });
            getLocations({ userId });
          }}
          loadingVendor={fetchingVendors}
          loadingLocation={fetchingLocations}
          onSubmitNewLocation={this.onSubmitNewLocation}
          locations={locations}
          loadingNewLocation={fetchingNewLocation}
          vendors={vendors}
          loadingNewStorage={fetchingNewStorage}
          onSubmitNewStorage={({ resetFields, ...rest }) => {
            addIntoInternalStorage(rest).then(({ isAdded }) => {
              if (!isAdded) return;
              resetFields();
              this.setState({ isInternalStorageModalOpen: false });
            });
          }}
        />
        <DimensionModal {...this.props} {...this.state} onCancel={this.closeDimensionModel} rerender={() => getReceivings()} />
      </div>
    );
  }
}

const mapStateToProps = ({
  inboundFlow,
  current_user
}) => ({
  ...inboundFlow,
  current_user
});

const mapActionsToProps = {
  ...actions,
  getStagingInventory,
  setPoFilter,
  setWorkOrderPage: setPageNumber,
  openAddToShipmentModal,
  setSelectedValuesForAddToShipment,
  getShipmentsForWorkOrder,
  setCasePackFilter,
  setUserFilterFromReceiving,
  getShipments,
  setUserFilterForWorkOrderFromReceiving,
  setPageForShipment,
  setKeywordFilterWorkorder,
  setKeywordFilterShipment,
  setScanFilter,
  setShipmentFilter,
  setWorkOrderFilter
}

export default connect(mapStateToProps, mapActionsToProps)(Grid);
