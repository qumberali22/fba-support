import React from "react";
import { Tooltip, Spin, Row, Col, Select, PageHeader, Input, Icon, Pagination, Button, Modal, notification } from 'antd';
import { AgGridReact } from "ag-grid-react";
import { isEmpty } from 'lodash';

const { confirm } = Modal;
const { Option } = Select;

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
    isModalForReListVisible: false,
    selectedRow: {},
    asin: '',
    sku: '',
    isAsinVefired: false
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

  showConfirmModalForPO = (locationItemId) => {
    const { addItemForPO, getStorageLocationsItems } = this.props;
    confirm({
      title: 'Are you sure you want to add this item to PO?',
      okText: 'Yes',
      cancelText: 'No',
      onOk() {
        if (locationItemId){
          addItemForPO(locationItemId).then(() => {
            getStorageLocationsItems();
          });
        } else {
          notification.warning({
            message: 'ADD TO PO',
            description: 'LocationItemID does not exist',
            top: 65
          });
        }
      }
    });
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

  updateQuantity = (params) => {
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

          updateLocationItems(locationId, userId, storedItemId, quantity);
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
      width: 190,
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
      field: 'quantity',
      width: 100,
      editable: true,
      valueSetter: this.updateQuantity,
      cellRendererFramework: ({value}) => {
        return (
          <div>
            {(value && value >= 0) ? value : 'N/A'}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      }
    },
    {
      headerName: 'ReList',
      children: [
        {
          headerName: 'SKU',
          field: 'relist_sku',
          width: 85,
          cellRenderer: ({ value, data }) => {
            const { relist_status } = data;

            if (!relist_status || relist_status === 'Completed') {
              return (value ? value : 'N/A')
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Asin',
          field: 'relist_asin',
          width: 85,
          cellRenderer: ({ value, data }) => {
            const { relist_status } = data;

            if (!relist_status || relist_status === 'Completed') {
              return (value ? value : 'N/A')
            }
            return 'N/A';
          }
        }, {
          headerName: 'Status',
          field: 'relist_status',
          width: 85,
          cellRenderer: ({ value }) => {
            if (value) {
              return value;
            }
            return 'N/A';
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
      cellRendererFramework: ({ data }) => {
        const { location, user, stored_item } = data || {};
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
        const showRelabelButton = () => {
          return (
            <Tooltip title='You can relabel only once !'>
              <Button
                size='small'
                style={{marginRight:5}}
                onClick={() => {
                  this.setState({
                    isModalForReListVisible: true,
                    selectedRow: data
                  });
                }}
                icon='retweet'>
                Relabel
              </Button>
            </Tooltip>
          );
        }
        const showAddToPoButton = () => {
          return (
            <Tooltip title='Add to PO'>
              <Button
                style={{marginRight:5}}
                size='small'
                onClick={() => {
                  this.showConfirmModalForPO(data.id);
                }}>
                <Icon type="shopping" />
              </Button>
            </Tooltip>
          );
        }
        return (
          <div style={{textAlign:'center'}}>
            {showRelabelButton()}
            {showAddToPoButton()}
            {showRemoveButton()}
          </div>
        );
      }
    }
  ];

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

  modelContent = (asin) => {
    const { isAsinVefired } = this.state;

    const showSKUField = () => {
      if (isAsinVefired) {
        return (<Input key='newSKU' addonBefore='New SKU' onChange={(e) => this.setState({ sku: e.target.value })}></Input>)
      }
      return (<div> Please enter valid ASIN !</div>);
    }

    return (
      <div>
        <p>
          Use this form if you want to relabel the {asin ? asin : 'N/A'} with a different ASIN.
        </p>
        <Input addonBefore='New ASIN' style={{marginBottom:10}} onChange={this.lookupListing}></Input>
        <div style={{textAlign: 'center'}}>
          {showSKUField()}
        </div>
      </div>
    );
  }

  clearLocalState = () => {
    this.setState({
      isModalForReListVisible: false,
      selectedRow: {},
      asin: '',
      sku: '',
      isAsinVefired: false
    });
  }

  saveForRelisting = e => {
    const { saveReListing, getStorageLocationsItems } = this.props;
    const { selectedRow, asin, sku } = this.state;
    const { id } = selectedRow;

    saveReListing(id, asin, sku).then(() => {
      this.clearLocalState();
      getStorageLocationsItems();
    }).catch(() => {
      this.clearLocalState();
      getStorageLocationsItems();
    });
  };

  renderModalForRelist = () => {
    const { isModalForReListVisible, isAsinVefired, selectedRow } = this.state;
    const { fetching } = this.props
    return (
      <div>
        <Modal
          title='RELABEL PRODUCT'
          visible={isModalForReListVisible}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          onOk={this.saveForRelisting}
          okButtonProps={(!isAsinVefired) ? {disabled: true} : {disabled: false,loading:fetching}}
          okText='Save'
          onCancel={this.clearLocalState}
          cancelText='Close'>
            {this.modelContent(seller_sku)}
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

  render() {
    const { totalRecords, locationsItems, locations, fetching, pagination, users } = this.props;
    let locationsList = [];
    let usersList = [];

    if (locations && locations.length) {
      locationsList = locations.map(({id, pallet, row}) => {
        return <Option key={id}>{`${row}${pallet}`}</Option>;
      });
    }
    if (users && users.length) {
      usersList = users.map(({id, full_name}) => {
        let user_name;
        if (full_name){
          user_name = full_name.trim();
        } else {
          user_name = 'N/A';
        }
        return <Option key={id}>{user_name ? user_name : 'N/A'}</Option>;
      });
    }
    return (
      <div id='mainDivForMastersInternalStorage' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Internal Storage'
          extra={[
            <Select
              key='1'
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
              key='2'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '200px', marginRight: 10 }}
              placeholder='Search by Users'
              onChange={this.selectUserFilter}>
                {usersList}
            </Select>,
            <Input key='3' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search by ASIN/SKU/TITLE" style={{ width: 250 }} />,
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
              getRowNodeId={({ id }) => id}
              pagination={false}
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
      </div>
    );
  }
}

export default Grid;
