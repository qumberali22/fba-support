import React from "react";
import { Tooltip, Spin, Row, Col, Tag, Divider, Select, PageHeader, Input, Icon, Pagination, Button, Modal, notification } from 'antd';
import { AgGridReact } from "ag-grid-react";
import { isEmpty } from 'lodash';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faWarehouse } from "@fortawesome/free-solid-svg-icons";

import InternalStorageModal from '../inboundFlow/receiving/InternalStorageModal';

const { confirm } = Modal;
const { Option } = Select;
library.add(faWarehouse);

const sideBar = {
  toolPanels: [{
    id: 'columns',
    labelDefault: 'Columns',
    labelKey: 'columns',
    iconKey: 'columns',
    toolPanel: 'agColumnsToolPanel',
    toolPanelParams: {
      suppressPivots: true,
      suppressPivotMode: true,
      suppressValues: true
    }
  }, {
    id: 'filters',
    labelDefault: 'Filters',
    labelKey: 'filters',
    iconKey: 'filter',
    toolPanel: 'agFiltersToolPanel'
  }],
  defaultToolPanel: false
};


let nodeToBeUpdated;
class Grid extends React.Component {
  state = {
    quantityForPO: -1,
    isModalForReListVisible: false,
    isNewItemModalOpen: false,
    selectedRow: {},
    userId: null,
    asin: '',
    sku: '',
    identifier: '',
    isAsinVefired: false,
    locationOptions: null,
    vendorsList: null,
    vendorId: null,
    sellable_quantity: null,
    unsellable_quantity: null,
    locationId: null,
    item_value: null
  }

  componentDidMount() {
    const { getStorageLocationsItems, getUsers, getAllLocations } = this.props;
    getStorageLocationsItems();
    getUsers();
    getAllLocations();
  }

  componentDidUpdate() {
    const { fetching, locationsItems, updatedLocationItem } = this.props;
    if (!fetching && this.gridApi) {
      if (locationsItems && locationsItems.length > 0) {
        if (nodeToBeUpdated && updatedLocationItem && (!(isEmpty(updatedLocationItem)))) {
          nodeToBeUpdated.data = updatedLocationItem;
          this.gridApi.redrawRows({
            rowNodes: [nodeToBeUpdated]
          });

          nodeToBeUpdated = undefined;
          const { clearUpdatedLocationItem } = this.props;
          clearUpdatedLocationItem();
        }
      }
    }
  }

  addItemToPo = (locationItemId, quantity) => {
    const { addItemForPO } = this.props;
    const { selectedRow, quantityForPO } = this.state;
    const { sellable_quantity } = selectedRow;
    if (locationItemId){
      if (quantityForPO <= sellable_quantity) {
        addItemForPO(locationItemId, quantity).then(() => {
          this.clearLocalState();
        });
      } else {
        notification.warning({
          message: 'ADD TO PO',
          description: 'Entered quantity must be not greater than sellable quantity !',
          top: 65
        });
        this.clearLocalState();
      }
    } else {
      notification.warning({
        message: 'ADD TO PO',
        description: 'LocationItemID does not exist',
        top: 65
      });
      this.clearLocalState();
    }
  }

  showDeleteConfirm = (userId, locationId, storedItemId) => {
    const { removeStoredItem, getStorageLocationsItems } = this.props;
    confirm({
      title: 'Are you sure you want to remove this storedItem?',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      onOk() {
        if (userId && locationId && storedItemId){
          removeStoredItem(userId, locationId, storedItemId).then(() => {
            getStorageLocationsItems();
          });
        } else {
          notification.warning({
            message: 'Remove Stored Item',
            description: 'Parameters missing',
            top: 65
          });
        }
      }
    });
  }

  updateUnSellableQuantity = (params) => {
    if (params.newValue != params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const quantity = Number(params.newValue);
        if (quantity > 0){
          const { data, node } = params;
          const { location, user, stored_item } = data
          const { id: locationId } = location || {};;
          const { id: userId } = user || {};;
          const { id: storedItemId } = stored_item || {};
          const { updateLocationItems } = this.props;
          nodeToBeUpdated = node;

          updateLocationItems(locationId, userId, storedItemId, null, quantity);
          return true;
        } else {
          notification.warning({
            message: (quantity === 0 ? 'You cannot set quantity to 0, you can remove this item!' : 'Please enter a valid quantity!'),
            duration: 3,
            top: 60
          });
          return false;
        }

      } else {
          notification.warning({
            message: 'Please enter a valid quantity!',
            duration: 3,
            top: 60
          });
      }
    }
    
    return false;
  }

  updateSellableQuantity = (params) => {
    if (params.newValue != params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const quantity = Number(params.newValue);
        if (quantity > 0){
          const { data, node } = params;
          const { location, user, stored_item } = data
          const { id: locationId } = location || {};;
          const { id: userId } = user || {};;
          const { id: storedItemId } = stored_item || {};
          const { updateLocationItems } = this.props;
          nodeToBeUpdated = node;

          updateLocationItems(locationId, userId, storedItemId, quantity, null);
          return true;
        } else {
          notification.warning({
            message: (quantity === 0 ? 'You cannot set quantity to 0, you can remove this item!' : 'Please enter a valid quantity!'),
            duration: 3,
            top: 60
          });
          return false;
        }

      } else {
          notification.warning({
            message: 'Please enter a valid quantity!',
            duration: 3,
            top: 60
          });
      }
    }
    
    return false;
  }

  columnDefinitions = [
    {
      headerName: "Location",
      field: "location",
      width: 130,
      cellRenderer: ({ value }) => {
        const { pallet, row } = value || {};
        if (pallet && row) {
          return `${row}${pallet}`;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'User',
      field: 'user.full_name',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Stored Item',
      children: [
        {
          headerName: 'Asin',
          field: 'stored_item.asin',
          width: 120,
          cellRenderer: ({ value }) => {
            if (value) {
              return value;
            }
            return 'N/A';
          }
        }
      ]
    },
    {
      headerName: 'Title',
      field: 'stored_item.seller_sku.item_name',
      width: 250,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'SKU',
      field: 'stored_item.seller_sku.sku',
      width: 170,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Sellable',
          field: 'sellable_quantity',
          width: 100,
          editable: true,
          valueSetter: this.updateSellableQuantity,
          cellRendererFramework: ({value}) => {
            return (
              <div>
                {(value >= 0) ? value : 'N/A'}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            );
          }
        },
        {
          headerName: 'Unsellable',
          field: 'unsellable_quantity',
          width: 100,
          editable: true,
          valueSetter: this.updateUnSellableQuantity,
          cellRendererFramework: ({value}) => {
            return (
              <div>
                {(value >= 0) ? value : 'N/A'}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            );
          }
        },
        {
          headerName: 'Staging',
          field: 'staging_quantity',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value === 0) {
              return value;
            }
            return 'N/A';
          }
        }
      ]
    },
    {
      headerName: 'ReLabel',
      children: [
        {
          headerName: 'SKU',
          field: 'relist_sku',
          width: 130,
          cellRenderer: ({ value }) => {
            return value && value.length ? value : 'N/A';
          }
        },
        {
          headerName: 'Asin',
          field: 'relist_asin',
          width: 110,
          cellRenderer: ({ value }) => {
            return value && value.length ? value : 'N/A';
          }
        }, {
          headerName: 'Status',
          field: 'relist_status',
          width: 85,
          cellRendererFramework: ({ value }) => {
            return (
              <div>
                {value ? 
                  <Tag color={value === 'Pending' ? '#FF7F21' : (value === 'Completed' ? '#4DC300': '#FF5555')}>{value}</Tag> 
                  : 'N/A'
                }
              </div>
            );
          }
        }, {
          headerName: 'Message',
          field: 'relist_message',
          width: 110,
          cellRenderer: ({ value }) => {
            if (value) {
              return value;
            }
            return 'N/A';
          }
        }
      ]
    },
    {
      headerName: 'Actions',
      field: 'actions',
      width: 170,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data, node } = params;
        const { location, user, stored_item, relist_status, sellable_quantity, staging_quantity } = data || {};
        const { id: locationId } = location || {};;
        const { id: userId } = user || {};;
        const { id: storedItemId } = stored_item || {};
        const showRemoveButton = () => {
          return (
            
            <Tooltip title='Remove Item'>
              <Button
                size='small'
                onClick={() => {
                  this.showDeleteConfirm(userId, locationId, storedItemId);
                }}>
                <Icon type='delete' />
              </Button>
            </Tooltip>
          );
        }
        const showRelistButton = (status, data) => {
          if (['Completed', 'Pending', 'Error'].includes(status)) {
            return (
              <Tooltip key="approve" title='You can relabel only once !'>
                <Button
                  style={{marginRight:5}} disabled size='small' icon='retweet'>
                  Relabel
                </Button>
              </Tooltip>
            );
          }
      
          return (
            <Button
              style={{marginRight:5}}
              size='small'
              onClick={() => {
                nodeToBeUpdated = node;
                this.showModalForReList(data)
              }}
              icon='retweet'>
              Relabel
            </Button>
          );
      
        }
        const showAddToPoButton = () => {
          return (
            <Tooltip title='Add to PO'>
              <Button
                style={{marginRight:5}}
                size='small'
                onClick={() => {
                  nodeToBeUpdated = node;
                  this.setState({
                    isModalForPoVisible: true,
                    selectedRow: data,
                    quantityForPO: (sellable_quantity - staging_quantity)
                  });
                }}>
                <Icon type="shopping" />
              </Button>
            </Tooltip>
          );
        }
        return (
          <div style={{textAlign:'center'}}>
            {showRelistButton(relist_status, data)}
            {showAddToPoButton()}
            {showRemoveButton()}
          </div>
        );
      }
    }
  ];

  showModalForReList = (selectedRow) => {
    this.setState({
      isModalForReListVisible: true,
      selectedRow
    });
  };

  verifyAsin = (e) => {
    const asin = e.target.value;

    if (asin && asin.length === 10) {
      this.setState({ isAsinVefired: true });
      this.setState({ asin });
    } else {
      this.setState({ isAsinVefired: false });
      this.setState({ asin: '' });
    }
  }

  lookupListing = (e) => {
    const { lookupExistingListing } = this.props;
    const asin = e.target.value;

    if (asin && asin.length === 10) {
      lookupExistingListing(asin).then(() => {
        this.setState({ isAsinVefired: true });
        this.setState({ asin });
      });
    } else {
      this.setState({ isAsinVefired: false });
      this.setState({ asin: '' });
    }
  }

  modelContent = (seller_sku) => {
    const { isAsinVefired } = this.state;
    const { relist_sku, fetching } = this.props;

    const showSKUField = () => {
      if (isAsinVefired) {
        if (relist_sku) {
          return (<Input key='existingSKU' disabled value={relist_sku} addonBefore='Existing SKU'></Input>)
        }

        return (<Input key='newSKU' addonBefore='New SKU' onChange={(e) => this.setState({ sku: e.target.value })}></Input>)
      }

      return (<div> Please enter valid ASIN !</div>);
    }

    return (
      <div>
        <Spin tip='Loading...' spinning={fetching}>
          <p>
            Use this form if you want to relabel the <b>{seller_sku ? seller_sku : 'N/A'}</b> with a different ASIN.
          </p>
          <Input addonBefore='New ASIN' style={{marginBottom:10}} onChange={this.lookupListing}></Input>
          <div style={{textAlign: 'center'}}>
            {showSKUField()}
          </div>
        </Spin>
      </div>
    );
  }

  clearLocalState = () => {
    this.setState({
      isModalForPoVisible: false,
      isModalForReListVisible: false,
      selectedRow: {},
      asin: '',
      sku: '',
      isAsinVefired: false
    });
  }

  saveForRelisting = () => {
    const { saveReListing, relist_sku } = this.props;
    const { selectedRow, asin, sku } = this.state;
    const { id } = selectedRow || {};
    if ((!sku) && relist_sku && relist_sku.length) {
      saveReListing(id, asin, relist_sku).then(() => {
        this.clearLocalState();
      }).catch(() => {
        this.clearLocalState();
      });
    } else {
      saveReListing(id, asin, sku).then(() => {
        this.clearLocalState();
      }).catch(() => {
        this.clearLocalState();
      });
    }
  }

  renderModalForRelist = () => {
    const { isModalForReListVisible, isAsinVefired, selectedRow } = this.state;
    const { stored_item } = selectedRow || {};
    const { asin } = stored_item || {};
    const { fetching } = this.props;
    return (
      <div>
        <Modal
          title='SHIPBACK -> RELABEL PRODUCT'
          visible={isModalForReListVisible}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          footer={[
            <Button key='cancel' onClick={this.clearLocalState} style={{ marginRight: '5px' }}>
              CANCEL
            </Button>,
            isAsinVefired ? 
              <Button key='quantity' style={{ marginRight: '5px' }} loading={fetching} onClick={() => this.saveForRelisting()}>
                {fetching ? 'RELABELING' : 'RELABEL'}
              </Button>
              : 
              <Button key='disabled' style={{ marginRight: '5px' }} disabled>
                RELABEL
              </Button>
          ]}
          >
            {this.modelContent(asin)}
        </Modal>
      </div>
    );
  }

  renderModalForPO = () => {
    const { selectedRow, isModalForPoVisible, quantityForPO } = this.state;
    const { fetching } = this.props;
    const { id } = selectedRow || {};
    return (
      <div>
        <Modal
          title='Add item to PO'
          visible={isModalForPoVisible}
          closable={false}
          destroyOnClose={true}
          onOk={() => this.addItemToPo(id, quantityForPO)}
          okText={fetching ? 'Adding item for PO' : 'Add'}
          okButtonProps={(quantityForPO > 0 && quantityForPO.toString().length) ? { loading: fetching, disabled: false } : {disabled: true}}
          onCancel={() => this.clearLocalState()}
          maskClosable={false}>
            <Input 
            addonBefore='Quantity'
            value={quantityForPO}
            onChange={({target}) => this.setState({quantityForPO: target.value.trim()})}/>
        </Modal>
      </div>
    );
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getStorageLocationsItems } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getStorageLocationsItems();
  }

  onPageChange = (pageNumber) => {
    const { getStorageLocationsItems,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getStorageLocationsItems();
  }

  onSortChange = (params) => {
    const { setSortOptions, getStorageLocationsItems } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getStorageLocationsItems();
  }

  refreshGrid = () => {
    const { getStorageLocationsItems } = this.props;
    getStorageLocationsItems();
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

  selectLocation = (locationId) => {
    const { setLocationFilter, setPageNumber, getStorageLocationsItems } = this.props;

    setLocationFilter(Number(locationId));
    setPageNumber(1);
    getStorageLocationsItems();
  }

  selectUserFilter = (userId) => {
    const { setUserFilter, setPageNumber, getStorageLocationsItems } = this.props;

    setUserFilter(Number(userId));
    setPageNumber(1);
    getStorageLocationsItems();
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getStorageLocationsItems } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getStorageLocationsItems();
  }, 500)
  selectAddItemLocation = (locationId) => {
    this.setState({
      locationId
    });
  }

  populateVendorsDropdown = (vendors) => {
    const vendorsList = vendors.map(({id, name}) => {
      return <Option key={id} value={id}>{name}</Option>
    });
    this.setState({vendorsList});
  }

  populateLocationsDropdown = (locationOptions) => {
    const { userLocations } = this.props;
    if (userLocations && userLocations.length) {
      locationOptions = userLocations.map(({id, pallet, row}) => {
        return <Option key={id}>{`Row: ${row}, Pallet: ${pallet}`}</Option>;
      });
    }
    this.setState({locationOptions});
  }

  selectVendor = (vendorId) => {
    this.setState({ vendorId });
  }

  selectUser = (userId) => {
    this.setState({ userId });
    const { getVendors, getAllLocationsForUser } = this.props;
    getVendors(userId).then(({payload})=>{
      this.populateVendorsDropdown(payload);
    });
    getAllLocationsForUser(userId).then(({payload})=>{
      this.populateLocationsDropdown(payload);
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
      locationOptions = userLocations.map(({ id, pallet, row }) => {
        return <Option key={id}>{`Row: ${row}, Pallet: ${pallet}`}</Option>;
      });
    }
    let usersList = [];
    if (users && users.length) {
      usersList = users.map(({ id, full_name }) => {
        full_name = ((full_name === '' || full_name === ' ') ? null : full_name);
        let user_name;
        if (full_name) {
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
        //visible={isNewItemModalOpen}
        closable={false}
        destroyOnClose={true}
        maskClosable={false}
        onOk={this.createNewItem}
        okText={fetching ? 'Creating' : 'Create'}
        okButtonProps={(item_value && userId && vendorId && locationId) ? { disabled: false, loading: fetching } : { disabled: true }}
        onCancel={this.closeModalForStorage}
        cancelText="Close"
      >
        <div style={{ textAlign: "center" }}>
          <Row style={{ marginTop: 5 }}>
            <Col span={24}>
              <Input
                placeholder="Enter ASIN/UPC"
                value={item_value}
                onChange={({ target }) => this.setState({ item_value: target.value.trim() })}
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
                onChange={({ target }) => this.setState({ sellable_quantity: target.value.trim() })}
              />
            </Col>
            <Col span={2}></Col>
            <Col span={11}>
              <Input
                type="number"
                addonBefore="Unsellable: "
                value={unsellable_quantity}
                onChange={({ target }) => this.setState({ unsellable_quantity: target.value.trim() })}
              />
            </Col>
          </Row>
        </div>
      </Modal>
    );
  }

  render() {
    const {
      totalRecords,
      locationsItems,
      locations,
      fetching,
      pagination,
      users,
      getVendors,
      getAllLocationsForUser,
      vendors,
      userLocations,
      saveItemForStorage,
      saveNewLocation,
      fetchingNewLocation
    } = this.props;
    const { isNewItemModalOpen } = this.state;

    let locationsList = [];
    let usersList = [];

    if (locations && locations.length) {
      locationsList = locations.map(({id, pallet, row}) => {
        return <Option key={id}>{`${row}${pallet}`}</Option>;
      });
    }
    if (users && users.length) {
      usersList = users.map(({ id, full_name, email }) => {
        full_name = ((full_name === '' || full_name === ' ') ? null : full_name);
        let label = email;
        let user_name;
        if (full_name){
          user_name = full_name.trim();
          label = `${user_name}${email}`;
        } else {
          user_name = 'N/A';
        }
        return (
          <Option key={id} value={id} label={label}>
            <div>{user_name}</div>
            <div style={{ fontSize: "13px" }}>{email}</div>
          </Option>
        );
      });
    }
    return (
      <div id='mainDivForMastersInternalStorage' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Internal Storage'
          extra={[
            <Tooltip
              title='Add to Internal Storage'
              key='1'>
              <Button
                style={{ marginLeft: '5px' }}
                onClick={() => this.setState({ isNewItemModalOpen: true })}
                type='primary'>
                <FontAwesomeIcon
                  icon='warehouse'
                />
              </Button>
            </Tooltip>,
            <Select
              key='2'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '200px' }}
              placeholder='Search by Locations'
              onChange={this.selectLocation}>
                {locationsList}
            </Select>,
            <Select
              key='3'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='label'
              style={{ width: '200px', marginRight: 10 }}
              placeholder='Search by Users'
              onChange={this.selectUserFilter}>
                {usersList}
            </Select>,
            <Input key='4' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search by ASIN/SKU/TITLE" style={{ width: 250 }} />,
          ]}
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
              rowData={locationsItems}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              // alwaysShowVerticalScroll
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              defaultColDef={this.defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
            />
          </div>
        </Spin>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={pagination.pageNumber}
                defaultPageSize={pagination.pageSize}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={this.onPageSizeChange}
                showQuickJumper
                total={totalRecords}
                onChange={this.onPageChange}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
        {this.renderModalForRelist()}
        {this.renderModalForPO()}
        {this.openModalForItemCreation()}


        <InternalStorageModal
          isVisible={isNewItemModalOpen}
          onClose={() => this.setState({ isNewItemModalOpen: false })}
          users={users}
          onChangeUser={(userId) => {
            getVendors(userId);
            getAllLocationsForUser(userId);
          }}
          loadingVendor={fetching}
          loadingLocation={fetching}
          onSubmitNewLocation={({ userId, setIsLocationPanelOpen, ...rest }) => {
            saveNewLocation({ userId, ...rest }).then(({ isAdded }) => {
              if (!isAdded) return;
              getAllLocationsForUser(userId);
              setIsLocationPanelOpen(false);
            });
          }}
          locations={userLocations}
          loadingNewLocation={fetchingNewLocation}
          vendors={vendors}
          loadingNewStorage={fetching}
          onSubmitNewStorage={({ resetFields, ...rest }) => {
            saveItemForStorage(rest).then(({ isAdded }) => {
              if (!isAdded) return;
              resetFields();
              this.setState({ isNewItemModalOpen: false });
            });
          }}
        />
      </div>
    );
  }
}

export default Grid;
