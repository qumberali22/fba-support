import React from 'react';
import _, { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, DatePicker, Drawer, Modal, Typography, Switch, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button, notification, Tag } from 'antd';
import { AgGridReact } from 'ag-grid-react';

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
class Grid extends React.Component {
  componentDidMount() {
    const params = window.location.search;
    let affiliateId = null;
    let userId = null;
    if (params) {
      ([affiliateId, userId] = params.split('&'));

      affiliateId = affiliateId.split('=')[1];
      affiliateId = parseInt(affiliateId, 10);

      userId = userId.split('=')[1];
      userId = parseInt(userId, 10);
    }

    const { getUsers, currentUser } = this.props;

    if (currentUser.isOwner) {
      getUsers(currentUser.isOwner).then(({ payload }) => {
        const { affiliate_managers } = payload;
        if (affiliate_managers.length) {
          if (affiliateId && userId) {
            this.onQueryAffiliateManagerChange(affiliateId, userId);
          } else {
            const affiliate_manager_id = affiliate_managers[0].id
            this.onAffiliateManagerChange(affiliate_manager_id);
          }
        }
      })
    } else {
      getUsers(currentUser.isOwner).then(({ payload }) => {
        const { users } = payload;
        if (users.length) {
          const user_id = users[0].id;

          if (userId) {
            this.onUserDropDownChange(userId);
          } else {
            this.onUserDropDownChange(user_id);
          }
        } else {
          this.onUserDropDownChange(null);
        }
      });
    }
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
      headerName: '',
      field: '',
      menuTabs: [],
      pinned: true,
      width: 40,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      sortable: false,
      cellRenderer: ({ data, node }) => {
        const { selectedItems } = this.props;
        const { item } = selectedItems.find(({ item }) => item.id === data.id) || {};
        if (item && item.id) {
          node.setSelected(true, false, true);
        }
      }
    },
    {
      headerName: 'Name',
      field: 'item_name',
      width: 290,
      cellRenderer: ({ data }) => {
        const { small_image, item_name } = data || {};
        return `<img style='margin-right:10px' width='30px' height='30px' src='${(small_image && small_image.length) ? small_image : '/assets/no-image.png'}' />${(item_name && item_name.length) ? item_name : 'N/A'}`;
      }
    }, {
      headerName: 'SKU',
      field: 'sku',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'FNSKU',
      field: 'fnsku',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Status',
      field: 'status',
      width: 100,
      cellRendererFramework: ({ value }) => value ? <Tag color={value === 'Inactive' ? 'red' : 'blue'}>{value}</Tag> : 'N/A'
    }, {
      headerName: 'Price',
      field: 'price',
      width: 100,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Cost',
      field: 'cost',
      width: 100,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Units In Stock',
      field: 'fulfillable_quantity',
      width: 150,
      cellRenderer: ({ value }) => value
    }, {
      headerName: 'Units Sold',
      field: 'sold_units',
      width: 120,
      cellRenderer: ({ value }) => value
    }, {
      headerName: 'Units Inbound',
      field: 'inbound_quantity',
      width: 150,
      cellRenderer: ({ value }) => value
    }, {
      headerName: 'Included in Profit Calculation',
      field: 'skip_from_calculation',
      width: 210,
      cellRendererFramework: ({ value }) => {
        if (value === false) {
          return <Tag color='blue'>YES</Tag>
        } else if (value === true) {
          return <Tag color='red'>NO</Tag>
        } else if (!value) {
          return 'N/A';
        }
      }
    }, {
      headerName: 'Created At',
      field: 'created_at',
      width: 170,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Updated At',
      field: 'updated_at',
      width: 170,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getSkus, selectedUser } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getSkus(selectedUser);
  }

  onPageChange = (pageNumber) => {
    const { getSkus, setPageNumber, selectedUser } = this.props;
    setPageNumber(pageNumber);
    getSkus(selectedUser);
  }

  onSortChange = (params) => {
    const { setSortOptions, getSkus, selectedUser } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getSkus(selectedUser);
  }

  refreshGrid = () => {
    const { getSkus, selectedUser } = this.props;
    getSkus(selectedUser);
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

  onAffiliateManagerChange = (affiliate_manager_id) => {
    const { getUsers, setAffiliateManagerId, setPageNumber } = this.props;
    setAffiliateManagerId(affiliate_manager_id);
    setPageNumber(1);
    getUsers().then(({ payload }) => {
      const { users } = payload;
      if (users.length) {
        const user_id = users[0].id;

        this.onUserDropDownChange(user_id);
      } else {
        this.onUserDropDownChange(null);
      }
    });
  }

  onQueryAffiliateManagerChange = (affiliate_manager_id, user_id) => {
    const { getUsers, setAffiliateManagerId, setPageNumber } = this.props;
    setAffiliateManagerId(affiliate_manager_id);
    setPageNumber(1);
    getUsers().then(({ payload }) => {
      const { users } = payload;
      if (users.length) {
        this.onUserDropDownChange(user_id);
      } else {
        this.onUserDropDownChange(null);
      }
    });
  }

  showAffiliateManagerDropdown = () => {
    let { affiliate_managers, affiliate_manager_id, currentUser, fetchingUsers } = this.props;
    const { isOwner } = currentUser;

    affiliate_managers = affiliate_managers || [];

    const managerOptions = affiliate_managers.map(({ id, name, email }) => {
      name = ((name === '' || name === ' ') ? null : name);

      let label = email;
      if (name) label = `${name}${email}`;

      return (<Option label={label} key={id} value={id}>
        <div>{name}</div>
        <div style={{ fontSize: '13px' }}>{email}</div>
      </Option>);
    });

    if (isOwner) {
      return (
        <Tooltip key="3" title='Select Affiliate Manager:'>
          <Select
            loading={fetchingUsers}
            getPopupContainer={trigger => trigger.parentNode}
            key='affiliate_manager'
            showSearch
            optionFilterProp="label"
            style={{ width: '200px', marginRight: 10 }}
            placeholder='Select Affiliate Manager'
            onChange={this.onAffiliateManagerChange}
            value={affiliate_manager_id}
          >
            {managerOptions}
          </Select>
        </Tooltip>
      );
    }

    return null;
  }

  state = {
    pagination: {}
  }

  onUserDropDownChange = (value) => {
    const { setSelectedUser, getSkus, setPageNumber } = this.props;
    setSelectedUser(value);
    setPageNumber(1);
    if (value) {
      getSkus(value);
    } else {
      notification.warning({
        top: 65,
        message: 'GET SKUS',
        description: 'selected userID does not exist'
      });
    }
  }

  handleSelectionChange = () => {
    const { pagination } = this.state;
    if (this.gridApi && pagination && this.props.pagination.pageNumber === pagination.pageNumber) {
      let { selectedItems } = this.props;
      selectedItems = selectedItems.filter(item => item.pageNo !== this.props.pagination.pageNumber);

      const selectedItemsThisPage = this.gridApi.getSelectedNodes().map(({ data }) => {
        return {
          pageNo: this.props.pagination.pageNumber,
          item: {
            ...data
          }
        };
      });
      selectedItems = selectedItems.concat(selectedItemsThisPage);

      if (selectedItemsThisPage.length === 0) {
        selectedItems = selectedItems.filter(item => item.pageNo !== this.props.pagination.pageNumber);
      }
      const { setSelectedItems } = this.props;
      setSelectedItems(selectedItems);
    }
  };

  handlePaginationChange = () => {
    const { pagination } = this.props;
    this.setState({
      pagination
    });
  };

  handleCheck = (isSkip) => {
    const { selectedItems, skipItemsFromCalculation, selectedUser, getSkus, clearSelectedItems } = this.props;
    const itemsList = selectedItems.map(({ item }) => item);
    const itemIds = itemsList.map(({ id }) => id);
    if (itemIds && itemIds.length) {
      skipItemsFromCalculation(itemIds, isSkip, selectedUser).then(() => {
        getSkus(selectedUser).then(() => {
          this.gridApi.deselectAll();
          clearSelectedItems();
        });
      });
    } else {
      notification.warning({
        top: 65,
        message: 'No selected Items !'
      });
    }
  }

  confirmSkipFromCalculation = (isSkip) => {
    const handleCheckMethod = this.handleCheck;
    confirm({
      title: `Do you want to ${isSkip === true ? 'exclude' : 'inlcude'} the selected items ${isSkip === true ? 'from' : 'for'} profit calculation?`,
      onOk() {
        handleCheckMethod(isSkip);
      },
      onCancel() { },
      okText: 'YES',
      cancelText: 'NO'
    });
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, getSkus, selectedUser, setPageNumber } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getSkus(selectedUser);
  }, 500);

  render() {
    const { pagination, total_records, skus, fetching, users, selectedUser, fetchingUsers, selectedItems } = this.props;;
    const userOptions = users && users.map(({ id, name, email }) => {
      name = ((name === '' || name === ' ') ? null : name);

      let label = email;
      if (name) label = `${name}${email}`;

      return (<Option label={label} key={id} value={id}>
        <div>{name}</div>
        <div style={{ fontSize: '13px' }}>{email}</div>
      </Option>);
    });
    return (
      <div id='mainDivForProfitCalculationManagersModule' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Dashboard'
          extra={[
            <Button key={1} icon='check-circle' disabled={!(selectedItems.length)} onClick={() => this.confirmSkipFromCalculation(false)} type='primary'>Include for Profit Calculation</Button>,
            <Button key={2} icon='close-circle' disabled={!(selectedItems.length)} onClick={() => this.confirmSkipFromCalculation(true)} type='primary' style={{ marginRight: 5 }}>Exclude from Profit Calculation</Button>,
            this.showAffiliateManagerDropdown(),
            <Tooltip key={4} title='Select User:'>
              <Select
                showSearch
                optionFilterProp="label"
                getPopupContainer={trigger => trigger.parentNode}
                loading={fetchingUsers}
                placeholder="Select a User"
                style={{ width: '200px', marginRight: 5 }}
                defaultActiveFirstOption={true}
                onChange={this.onUserDropDownChange}
                value={selectedUser}
              >
                {userOptions}
              </Select>
            </Tooltip>,
            <Input key={5} style={{ width: '223px' }} onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder='Search by Title, Asin, Sku, Fnsku' />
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
              rowData={skus}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              onPaginationChanged={this.handlePaginationChange}
              onSelectionChanged={this.handleSelectionChange}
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
                total={total_records}
                onChange={this.onPageChange}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={this.refreshGrid} key='2' type='primary' icon='reload'></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    );
  }
}

export default Grid;
