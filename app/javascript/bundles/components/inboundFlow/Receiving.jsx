import React from 'react';
import { Spin, Tooltip, Popconfirm, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button, InputNumber, Popover, Modal } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { findKey } from 'lodash';
import { connect } from 'react-redux';

import * as actions from '../../actions/inboundFlow/inboundFlow';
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
  setScanFilter
} from '../../actions/stagingInventory';

import {
  setUserFilterFromReceiving,
  getShipments, setPageNumber as setPageForShipment,
  setKeywordFilter as setKeywordFilterShipment
} from '../../actions/inboundFlow/shipment';

import generateFnskuLabels from '../../../utils/utils';
import { CONDITION_TYPE } from '../../constants/products';
import ReceiveModal from './ReceiveModal';

const { Option } = Select;

class Grid extends React.Component {
  componentDidMount() {
    const { getUsers, getCompanies, getReceivings } = this.props;
    getReceivings().then(() => {
      getUsers();
      getCompanies();
    });
  }

  componentWillReceiveProps(nextProps) {
    const { newReceived, updatePackcount } = nextProps;
    const { selectedNode } = this.state;
    const { getStagingInventory, setPoFilter, setWorkOrderPage, setIsUpdatedPackcountToFalse } = this.props;
    const { fetching, newPackcountReceived } = updatePackcount || {};

    if (newReceived) {
      const { pending_po: pendingPo } = newReceived;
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
    isNewItemModalOpen: false,
    selectedId: '',
    selectedNode: '',
    noOfStickers: 1,
    locationOptions: null,
    vendorsList: null,
    vendorId: null,
    sellable_quantity: null,
    unsellable_quantity: null,
    locationId: null,
    item_value: null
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
      field: 'pending_po.vendoritem.seller_sku.user.full_name',
      width: 130,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Missing',
      field: 'pending_po.missing',
      width: 85,
      sortable: true,
    }, {
      headerName: 'PO#',
      field: 'pending_po.pending_po_index.po_code',
      width: 110,
      cellRenderer: ({ value, data }) => {
        const po_name = data.pending_po.pending_po_index.po_name;

        return (value || po_name || 'N/A');
      }
    }, {
      headerName: 'Customer Code',
      field: 'pending_po.pending_po_index.customer_code',
      width: 170,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Order ID',
      field: 'pending_po.order_id',
      width: 170,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Date Created',
      field: 'created_at',
      width: 130,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Title',
      field: 'pending_po.vendoritem.vendorasin.name',
      width: 180,
      cellRenderer: ({ value, data }) => {
        const { pending_po } = data || {};
        const { vendoritem } = pending_po || {};
        const { seller_sku, vendortitle } = vendoritem || {};
        const { item_name } = seller_sku || {};
        return item_name || value || vendortitle;
      }
    }, {
      headerName: 'ASIN',
      field: 'pending_po.vendoritem.asin',
      width: 110,
      cellRendererFramework: ({ value }) =>
        <a href={`https://www.amazon.com/gp/product/${value}`} target="_blank">{value}</a>
    }, {
      headerName: 'Vendor',
      field: 'pending_po.vendoritem.vendor.name',
      width: 80,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Vendor SKU',
      field: 'pending_po.vendoritem.vendorsku',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Seller SKU',
      field: 'pending_po.vendoritem.seller_sku.sku',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'SKU Status',
      field: 'pending_po.vendoritem.seller_sku.sku_status',
      width: 100,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'FNSKU',
      field: 'pending_po.vendoritem.seller_sku.fnsku',
      width: 160,
      sortable: true
    }, {
      headerName: 'UPC',
      field: 'pending_po.vendoritem.upc',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Received',
      field: 'pending_po.received_quantity',
      width: 100,
      sortable: true
    }, {
      headerName: 'Buy Qty',
      field: 'pending_po.order_quantity',
      width: 100,
      sortable: true
    }, {
      headerName: 'Damage',
      field: 'pending_po.damaged_qty',
      width: 100,
      sortable: true
    }, {
      headerName: 'Bundle Quantity',
      field: 'pending_po.bundle_quantity',
      width: 150,
      sortable: true
    }, {
      headerName: 'Prep Instruction',
      field: 'pending_po.vendoritem.seller_sku.prepinstruction',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Actions',
      pinned: 'right',
      width: 180,
      cellRendererFramework: ({ node, data }) => {
        const { complete, recreateSku } = this.props;
        const { pending_po } = data;
        const { id, vendoritem, bundle_quantity } = pending_po || {};
        const { seller_sku } = vendoritem || {};
        const { fnsku } = seller_sku || {};
        const { noOfStickers } = this.state;
        return (
          <div>
            <Tooltip
              title='Receive'>
              <Button
                style={{ width: 35, marginRight: 5 }}
                onClick={() => this.handleModalOpen({ id, node, packcount: bundle_quantity ? bundle_quantity : 1 })}
                size='small'>
                <Icon type='inbox' />
              </Button>
            </Tooltip>

            <Tooltip title='Re-Create SKU'>
              <Button
                style={{ width: 35, marginRight: 5 }}
                onClick={() => recreateSku({ id })}
                size='small'>
                <Icon type='rollback' />
              </Button>
            </Tooltip>

            <Popconfirm
              placement="left"
              title='Do you want to complete'
              onConfirm={() => complete({ id })}
              okText="Yes"
              cancelText="No">
              <Tooltip title='Complete'>
                <Button
                  style={{ width: 35, marginRight: 5 }}
                  size='small'>
                  <Icon type='check' />
                </Button>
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
                    defaultValue={noOfStickers}
                    onChange={this.onChangeNoOfSticker}
                    style={{ width: '50px' }}
                  />
                  <Button
                    type='primary'
                    disabled={!fnsku}
                    onClick={() => this.handleGetSticker(id)}
                    style={{
                      marginLeft: '8px',
                      marginTop: '-1px'
                    }}
                    size="small">
                    <Icon type="download" />
                  </Button>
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
                  style={{ width: 35, marginRight: 5 }}
                  size='small'>
                  <Icon type='barcode' />
                </Button>
              </Tooltip>
            </Popover>
          </div>
        );
      }
    }
  ];

  onChangeNoOfSticker = (number) => {
    this.setState({ noOfStickers: number });
  }

  handleChildInstance = ({ instance }) => {
    this.receiveModal = instance;
  }

  handleModalOpen = ({ id, node, packcount }) => {
    this.setState({
      isModalOpen: true,
      selectedId: id,
      selectedNode: node
    });

    this.receiveModal.setState({ packcount });
  }

  handleModalClose = () => {
    this.setState({
      isModalOpen: false,
      selectedNode: ''
    });
  }
  

  createNewItem = () => {
    const { sellable_quantity, unsellable_quantity, identifier, userId, vendorId, locationId, item_value } = this.state;
    const { saveItemForStorage } = this.props;
    saveItemForStorage({itemValue:item_value, unSellableQuantity: unsellable_quantity, sellableQuantity: sellable_quantity, userID: userId, vendorItemId: vendorId, locationId}).then(({success}) => {
      if (success){
        notification.success({
          top: 80,
          message: 'Items added successfully!'
        });
      }
      this.closeModalForStorage();
    });
  }
  closeModalForStorage = () => {
    this.setState({ isNewItemModalOpen: false, vendorsList: null, locationOptions: null, sellable_quantity:null, unsellable_quantity:null, item_value:null })
  }

  openModalForItemCreation = () => {
    const { isNewItemModalOpen, sellable_quantity, unsellable_quantity, userId, vendorId, locationId, item_value } = this.state;
    const { users, userLocations, fetching } = this.props;
    let locationOptions = [];
    if (userLocations && userLocations.length) {
      locationOptions = userLocations.map(({id, pallet, row}) => {
        return <Option key={id}>{`Row: ${row}, Pallet: ${pallet}`}</Option>;
      });
    }
    let usersList = [];
    if (users && users.length) {
      usersList = users.map(({ id, full_name }) => {
        full_name = ((full_name === '' || full_name === ' ') ? null : full_name);
        let user_name;
        if (full_name){
          user_name = full_name.trim();
        } else {
          user_name = 'N/A';
        }
        return (
          <Option key={id} value={id}>
            <div>{user_name}</div>
          </Option>
        );
      });
  }

    return (
      <Modal
        title="Add Product to internal Storage"
        visible={isNewItemModalOpen}
        closable={false}
        destroyOnClose={true}
        maskClosable={false}
        onOk={this.createNewItem}
        okText={fetching ? 'Creating' : 'Create'}
        okButtonProps={(item_value && userId && vendorId && locationId )  ? { disabled: false, loading: fetching} : { disabled: true }}
        onCancel={this.closeModalForStorage}
        cancelText="Close"
      >
        <div style={{ textAlign: "center" }}>
          <Row style={{ marginTop: 5 }}>
          <Col span={24}>
              <Input
                placeholder="Enter ASIN/UPC"
                value={item_value}
                onChange={({target}) => this.setState({item_value: target.value.trim()})}
              />
            </Col>
          </Row>
          <Row style={{ marginTop: 5 }}>
            <Col span={24}>
              <Select
                addonBefore="Sellable: "
                style={{ marginTop: 5 }}
                placeholder="Select user"
                onChange={this.selectUser}
                style={{ width: "100%" }}
              >
                {usersList}
              </Select>
            </Col>
          </Row>
          <Row style={{ marginTop: 5 }}>
            <Col span={24}>
              <Select
                addonBefore="Sellable: "
                disabled={!userId}
                placeholder="Select vendor"
                style={{ width: "100px", paddingTop: 10 }}
                onChange={this.selectVendor}
                style={{ width: "100%" }}
              >
                {this.state.vendorsList}
              </Select>
            </Col>
          </Row>
          <Row style={{ marginTop: 5 }}>
            <Col span={24}>
              <Select
                showSearch
                optionFilterProp="children"
                disabled={!userId}
                addonBefore="Sellable: "
                placeholder="Select location"
                onChange={this.selectAddItemLocation}
                style={{ width: "100%" }}
              >
                {this.state.locationOptions}
              </Select>
            </Col>
          </Row>
          <Row style={{ marginTop: 5 }}>
            <Col span={11}>
              <Input
                type="number"
                addonBefore="Sellable: "
                value={sellable_quantity}
                onChange={({target}) => this.setState({sellable_quantity: target.value.trim()})}
              />
            </Col>
            <Col span={2}></Col>
            <Col span={11}>
              <Input
                type="number"
                addonBefore="Unsellable: "
                value={unsellable_quantity}
                onChange={({target}) => this.setState({unsellable_quantity: target.value.trim()})}
              />
            </Col>
          </Row>
        </div>
      </Modal>
    );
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

  handleGetSticker = (id, stickerCount) => {
    const { receiving } = this.props;
    const { pending_po } = receiving.find(({ pending_po }) => pending_po.id === id) || {};
    if (!pending_po) return;

    const { vendoritem, bundle_quantity } = pending_po;
    const { seller_sku, title } = vendoritem || {};
    const { fnsku, prepinstruction, user, item_condition } = seller_sku || {};
    const { full_name } = user || {};

    const conditationKey = findKey(CONDITION_TYPE, ({ value }) => value == item_condition );
    const { label } = CONDITION_TYPE[conditationKey] || {};
    const { noOfStickers } = this.state;

    if (!fnsku) return;

    generateFnskuLabels({
      fnsku: fnsku,
      title: title,
      condition: label,
      expiryDate: 'N/A',
      packageQuantity: bundle_quantity,
      numberOfLabels: (stickerCount || noOfStickers || 1) / bundle_quantity,
      username: full_name,
      prepInstruction: prepinstruction
    });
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
  }

  setKeywordFilter = _.debounce(({ target: { value }}) => {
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
    const { pending_po: pendingPo } = data;
    const { id } = pendingPo || {};

    setPoFilter({ id });
    setWorkOrderPage(1);
    getStagingInventory();
  }

  render() {
    const { users, pagination, total, receiving, fetching, companies = [] } = this.props;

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

    return (
      <div id='mainDivForCustomerInvoices' style={{ height: '100%' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Receiving'
          extra={[
            <Tooltip title='Add Item To Internal Storage'>
              <Button style={{marginLeft:5}} onClick={() => this.setState({isNewItemModalOpen: true})} type='primary' icon='plus'/>
          </Tooltip>,
            <Select
              key='1'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '200px', marginRight: 5 }}
              placeholder='Search by Company'
              onChange={this.selectCompanyFilter}>
                {CompanyOptions}
            </Select>,
            <Select
              key='2'
              maxTagTextLength={10}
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
            </Select>,
            <Input
              suffix={
                <Tooltip title="UPC/ASIN/SKU/Product Name/Customer Code/PO #/Order ID">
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
          ]}>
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
              getRowNodeId={({ pending_po: { id } }) => id}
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
            margin: '5px 10px 3px 10px',
            height: '23px',
            display: 'flex',
            flexDirection: 'row',
            float: 'right'
          }}>
          <div>
            <Pagination
              style={{ float: 'right', marginRight: '20px' }}
              current={pagination.pageNumber}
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
        />
        {this.openModalForItemCreation()}
      </div>
    );
  }
}

const mapStateToProps = ({
  inboundFlow,
  current_user_role,
  current_user_id
}) => ({
  ...inboundFlow,
  current_user_role,
  current_user_id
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
  setScanFilter
}

export default connect(mapStateToProps, mapActionsToProps)(Grid);
