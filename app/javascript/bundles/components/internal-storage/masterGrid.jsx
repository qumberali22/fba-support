import React from "react";
import { Tooltip, Spin, Row, Col, Tag, Divider, Select, PageHeader, Input, Icon, Pagination, Button, Modal, notification, Checkbox } from 'antd';
import { AgGridReact } from "ag-grid-react";
import _, { isEmpty } from 'lodash';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faWarehouse } from "@fortawesome/free-solid-svg-icons";

import InternalStorageModal from '../inboundFlow/receiving/InternalStorageModal.jsx';
import { exportAsXlsx } from '../../actions/utils/export';
import SuperSelect from '../customComponents/SuperSelect.jsx';
import RelabelModal from './RelabelModal.jsx';
import AddToWorkOrderModal from './AddToWorkOrderModal.jsx';
import moment from "moment";

const { confirm } = Modal;
const { Option } = Select;
const { Group } = Input;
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
    isAsinVefired: false,
    sellable_quantity: null,
    unsellable_quantity: null,
    locationId: null,
    isAddToWorkOrderOpen: false,
  }

  componentDidMount() {
    const { getStorageLocationsItems, getUsers, getAllLocations } = this.props;
    getStorageLocationsItems();
    getUsers();
    getAllLocations(null, true);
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
    if (locationItemId) {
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
        if (userId && locationId && storedItemId) {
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
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))) {
        const quantity = Number(params.newValue);
        if (quantity > 0) {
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
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))) {
        const quantity = Number(params.newValue);
        if (quantity > 0) {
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

  showModalForReList = (selectedRow) => {
    this.setState({
      isModalForReListVisible: true,
      selectedRow
    });
  };

  columnDefinitions = [
    {
      headerName: "Warehouse",
      field: "location.warehouse.name",
      width: 170,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: "Location",
      field: "location",
      width: 100,
      cellRenderer: ({ value }) => {
        const { pallet, row } = value || {};
        if (pallet && row) {
          return `${row}-${pallet}`;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'User',
      field: 'user.full_name',
      width: 120,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'PO #',
      field: 'po_name',
      width: 170,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Vendor',
      field: 'stored_item.vendor_obj.name',
      width: 120,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Stored Item',
      children: [
        {
          headerName: 'Asin',
          field: 'stored_item.asin',
          width: 110,
          cellRenderer: ({ value }) => (value || 'N/A')
        }, {
          headerName: 'UPC',
          field: 'stored_item.vendorasin.upc',
          width: 120,
          cellRenderer: ({ value }) => (value || 'N/A')
        }
      ]
    },
    {
      headerName: 'Title',
      field: 'stored_item.seller_sku.item_name',
      width: 200,
      cellRenderer: ({ value, data }) => {
        const { stored_item } = data || {};
        const { vendorasin, vendortitle } = stored_item || {};
        const { name } = vendorasin || {};
        return name || value || vendortitle || 'N/A';
      }
    },
    {
      headerName: 'SKU',
      field: 'stored_item.seller_sku.sku',
      width: 170,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Gated Status',
      field: 'stored_item.seller_sku.sku_status',
      width: 170,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Distro Cost',
      field: 'distro_cost',
      width: 170,
      cellRenderer: ({ value }) => (value && (value >= 0)) ? `$${value}` : '$0'
    },
    {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Sellable',
          field: 'sellable_quantity',
          width: 100,
          editable: ({ data }) => !data.outbound_shipment_id,
          valueSetter: this.updateSellableQuantity,
          cellRendererFramework: ({ value, data }) => {
            const { outbound_shipment_id } = data || {};
            return (
              <div>
                {(value >= 0) ? value : 'N/A'}
                {!outbound_shipment_id && <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />}
              </div>
            );
          }
        },
        {
          headerName: 'Unsellable',
          field: 'unsellable_quantity',
          width: 100,
          editable: ({ data }) => !data.outbound_shipment_id,
          valueSetter: this.updateUnSellableQuantity,
          cellRendererFramework: ({ value, data }) => {
            const { outbound_shipment_id } = data || {};
            return (
              <div>
                {(value >= 0) ? value : 'N/A'}
                {!outbound_shipment_id && <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />}
              </div>
            );
          }
        },
        {
          headerName: 'Reserved',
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
                  <Tag color={value === 'Pending' ? '#FF7F21' : (value === 'Completed' ? '#4DC300' : '#FF5555')}>{value}</Tag>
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
      headerName: 'Created At',
      field: 'created_at',
      width: 170,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL HH:mm') : 'N/A')
    },
    {
      headerName: 'Actions',
      field: 'actions',
      width: 190,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data, node } = params;
        const { location, user, stored_item, sellable_quantity, staging_quantity, outbound_shipment_id, relist_status, id } = data || {};
        const { id: locationId } = location || {};;
        const { id: userId } = user || {};;
        const { id: storedItemId, seller_sku } = stored_item || {};
        const { sku_status, stranded } = seller_sku || {};


        const showRemoveButton = () => {

          if (outbound_shipment_id) {
            return (
              <Tooltip title={`You can't as relative Work Order Exist`}>
                <Button
                  disabled={outbound_shipment_id}
                  size='small'>
                  <Icon type='delete' />
                </Button>
              </Tooltip>
            );
          }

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

        const showAddToPoButton = () => {
          return (
            <Tooltip title='Add to PO'>
              <Button
                style={{ marginRight: 5 }}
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

        const showAddToWorkOrderButton = () => {
          if (['Pending'].includes(relist_status) || outbound_shipment_id || !(seller_sku) || sku_status !== 'OK' || stranded === true) {
            let tooltip = 'Re labeling is still in progress';
            if (outbound_shipment_id) {
              tooltip = 'It is already exist in Work Order';
            } else if (!(stored_item && stored_item.seller_sku)) {
              tooltip = 'Relabel first as no SKU attached';
            } else if (sku_status !== 'OK' || stranded === true) {
              tooltip = 'Product is still Gated';
            }

            return (
              <Tooltip title={tooltip}>
                <Button
                  disabled={true}
                  size='small'
                  icon='inbox'>
                </Button>
              </Tooltip>
            );
          }

          return (
            <Tooltip title='Add to Work Order'>
              <Button
                size='small'
                icon='inbox'
                onClick={() => {
                  nodeToBeUpdated = node;
                  this.setState({
                    isAddToWorkOrderOpen: true,
                    selectedRow: data
                  });
                }}>
              </Button>
            </Tooltip>
          );
        }

        const showRelabelButton = () => {
          if (['Pending', 'Completed'].includes(relist_status) || outbound_shipment_id) {
            let tooltip = 'Re labeling is still in progress';
            if (outbound_shipment_id) {
              tooltip = `You can't as it exist over Work Order`;
            } else if (relist_status === 'Completed') {
              tooltip = 'You already relabelled the product.';
            }

            return (
              <Tooltip title={tooltip}>
                <Button
                  disabled={true}
                  size='small'
                  icon='retweet'>
                  Relabel
                </Button>
              </Tooltip>
            );
          }

          return (
            <Button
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

        return (
          <Group>
            <Tooltip
              title={!seller_sku ? "Can't Re-verify Gated" : "Re-verify Gated"}
            >
              <Button
                disabled={!seller_sku}
                size="small"
                onClick={() => {
                  nodeToBeUpdated = node
                  return this.handleReverifyButton(id)
                }}
              >
                <Icon type="sync" />
              </Button>

            </Tooltip>
            {userId == 8 ? null : showAddToWorkOrderButton()}
            {userId == 8 ? null : showRelabelButton()}
            {showRemoveButton()}
          </Group>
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

  handleReverifyButton = (id, node) => {
    const { reverifyGated } = this.props;
    reverifyGated(id).then((data) => {
      const { payload } = data;
      if (nodeToBeUpdated) {
        nodeToBeUpdated.data = payload.location_item;
        this.gridApi.redrawRows({
          rowNodes: [nodeToBeUpdated]
        })
      }
    })
  }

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
          okButtonProps={(quantityForPO > 0 && quantityForPO.toString().length) ? { loading: fetching, disabled: false } : { disabled: true }}
          onCancel={() => this.clearLocalState()}
          maskClosable={false}>
          <Input
            addonBefore='Quantity'
            value={quantityForPO}
            onChange={({ target }) => this.setState({ quantityForPO: target.value.trim() })} />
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
    const { getStorageLocationsItems, setPageNumber } = this.props;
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

  handleExportExcel = () => {
    const { getExportProducts } = this.props;
    getExportProducts().then(({ products }) => {
      if (!products || !products.length) return;


      const columns = this.columnApi
        .getAllDisplayedColumns()
        .map(({ colDef }) => colDef)
        .filter(({ headerName }) => headerName && headerName !== 'Actions');
      exportAsXlsx({
        gridData: products,
        columns,
        sheetName: 'Products',
        fileName: `Products_${Date.now()}`,
      })
    })
  }

  selectVendorFilter = (vendorId) => {
    const { setFilter, getStorageLocationsItems } = this.props;

    setFilter({ field: 'vendor_id', operator: '=', value: vendorId });
    getStorageLocationsItems();
  }

  checkStateHandler = ({ target: { checked } }) => {
    const { setFilter, getStorageLocationsItems } = this.props;

    setFilter({ field: 'gated', operator: '=', value: checked });
    getStorageLocationsItems();
  }

  clearLocal = () => {
    const { getStorageLocationsItems } = this.props;
    getStorageLocationsItems();

    this.setState({
      quantityForPO: -1,
      selectedRow: {},
      isModalForReListVisible: false
    });
  }

  handleCloseAddToWorkOrder = () => {
    this.setState({ isAddToWorkOrderOpen: false });
  }

  onAddToWorkOrder = ({ locationItem }) => {
    if (nodeToBeUpdated) {
      nodeToBeUpdated.data = locationItem;
      this.gridApi.redrawRows({
        rowNodes: [nodeToBeUpdated]
      });
    }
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
      fetchingNewLocation,
      getStorageLocationsItems,
      masterInternalStorage
    } = this.props;
    const { isNewItemModalOpen } = this.state;

    let locationsList = [];
    let usersList = [];
    let vendorNameList = [];

    if (locations && locations.length) {
      locationsList = locations.map(({ id, pallet, row }) => {
        return <Option key={id}>{`${row}-${pallet}`}</Option>;
      });
    }
    if (users && users.length) {
      usersList = users.map(({ id, full_name, email }) => {
        full_name = ((full_name === '' || full_name === ' ') ? null : full_name);
        let label = email;
        let user_name;
        if (full_name) {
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
    if (vendors && vendors.length) {
      vendorNameList = vendors.map(({ id, name }) => {
        return <Option key={id}>{`${name}`}</Option>
      })
    }
    return (
      <div id='mainDivForMastersInternalStorage' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Internal Storage'
          extra={[
            <Checkbox
              style={{ marginRight: '3px' }}
              key="checkbox"
              onClick={this.checkStateHandler}
            >
              Gated
            </Checkbox>,
            <Tooltip
              title='Add to Internal Storage'
              key='1'>
              <Button
                style={{ marginRight: '5px' }}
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
              style={{ width: '150px', marginRight: '5px' }}
              placeholder='Search Locations'
              getPopupContainer={trigger => trigger.parentNode}
              onChange={this.selectLocation}>
              {locationsList}
            </Select>,
            <Select
              key='3'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='label'
              style={{ width: '170px', marginRight: 5 }}
              placeholder='Search by Users'
              getPopupContainer={trigger => trigger.parentNode}
              onChange={this.selectUserFilter}>
              {usersList}
            </Select>,
            <SuperSelect
              key="super select"
              loading={fetching}
              showSearch
              optionFilterProp='children'
              maxTagCount={1}
              maxTagTextLength={6}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '160px', marginRight: 3 }}
              placeholder="Search by Vendors"
              onChange={this.selectVendorFilter}
              notFoundContent={
                <div style={{ textAlign: 'center' }}>
                  Not Found
                </div>
              }
            >
              {vendorNameList}
            </SuperSelect>,
            <Input
              suffix={
                <Tooltip title="ASIN/SKU/TITLE">
                  <Icon type="question-circle" />
                </Tooltip>
              }
              key='4'
              onChange={(e) => { e.persist(); this.setKeywordFilter(e); }}
              placeholder="Search"
              style={{ width: 150 }} />,
            <Tooltip title="Export as xlsx">
              <Button
                type="primary"
                icon="export"
                onClick={this.handleExportExcel}
              />
            </Tooltip>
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
        {this.renderModalForPO()}


        <InternalStorageModal
          isVisible={isNewItemModalOpen}
          onClose={() => this.setState({ isNewItemModalOpen: false })}
          users={users}
          onChangeUser={(userId) => {
            getVendors(userId);
            getAllLocationsForUser(userId, false);
          }}
          loadingVendor={fetching}
          loadingLocation={fetching}
          onSubmitNewLocation={({ userId, setIsLocationPanelOpen, setParentFields, ...rest }) => {
            saveNewLocation({ userId, ...rest }).then(({ isAdded }) => {
              if (!isAdded) return;

              const { row, pallet } = rest;
              getAllLocationsForUser(userId, false).then(({ locations }) => {
                const { id } = locations.find((location) => row == location.row && pallet == location.pallet) || {};
                setParentFields({ location: id });
              });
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
              getStorageLocationsItems();
            });
          }}
          {...this.props}
          {...this.state}
        />

        <AddToWorkOrderModal
          {...this.state}
          {...this.props}
          {...masterInternalStorage}
          onClose={this.handleCloseAddToWorkOrder}
          onAddToWorkOrder={this.onAddToWorkOrder}
        />

        <RelabelModal
          {...this.state}
          {...this.props}
          {...masterInternalStorage}
          onClose={this.clearLocal}
        />
      </div>
    );
  }
}

export default Grid;
