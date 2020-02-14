import PropTypes from 'prop-types';
import React from 'react';
import { round, find } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, DatePicker, Drawer, Modal, Typography, Switch, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button, notification, Tag } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const { MonthPicker } = DatePicker;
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
    const { getUsers, currentUser } = this.props;
    
    if (currentUser.isOwner) {
      getUsers().then(({ payload }) => {
        const { affiliate_managers } = payload;
        if (affiliate_managers.length) {
          const affiliate_manager_id = affiliate_managers[0].id
          this.onAffiliateManagerChange(affiliate_manager_id);
        }
      })
    } else {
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
    },{
      headerName: 'ASIN',
      field: 'asin',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'FNSKU',
      field: 'fnsku',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Status',
      field: 'status',
      width: 100,
      cellRendererFramework: ({ value }) => value ? <Tag color={value === 'Inactive' ? 'red' : 'blue' }>{value}</Tag> : 'N/A'
    },{
      headerName: 'Price',
      field: 'price',
      width: 100,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Cost',
      field: 'cost',
      width: 100,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Included in Profit Calculation',
      field: 'skip_from_calculation',
      width: 210,
      cellRendererFramework: ({ value }) => {
        if (value === true){
          return <Tag color='blue'>YES</Tag>
        } else if (value === false) {
          return <Tag color='red'>NO</Tag>
        } else if (!value){
          return 'N/A';
        }
      }
    },{
      headerName: 'Created At',
      field: 'created_at',
      width: 170,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Updated At',
      field: 'updated_at',
      width: 170,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: "Actions",
      width: 100,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { charge_type } = params.data;
        return (
          <div style={{ textAlign: 'center' }}>
            <Tooltip placement='left' title='Download PDF'>
              <Button
                key='pdf'
                style={{ marginRight: 5 }}
                size='small'
                icon='file-pdf'
                onClick={() => this.handleRemoveCharge(charge_type)}
                >
              </Button>
            </Tooltip>
            <Tooltip title='Download CSV'>
              <Button
                key='csv'
                size='small'
                icon='file-excel'
                onClick={() => this.handleRemoveCharge(charge_type)}
                >
              </Button>
            </Tooltip>
          </div>
        );
      },
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getAffiliateInvoices, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;

    setPageNumber(1);
    setPageSize(pageSize);
    getAffiliateInvoices(selectedUser);
  }

  onPageChange = (pageNumber) => {
    const { getAffiliateInvoices,setPageNumber, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;

    setPageNumber(pageNumber);
    getAffiliateInvoices(selectedUser);
  }

  onSortChange = (params) => {
    const { setSortOptions, getAffiliateInvoices, selectedUser } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getAffiliateInvoices(selectedUser);
  }

  refreshGrid = () => {
    const { getAffiliateInvoices, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;
    getAffiliateInvoices(selectedUser);
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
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

  showAffiliateManagerDropdown = () => {
    const { affiliateInvoices, currentUser } = this.props;
    let { affiliate_managers, affiliate_manager_id, fetchingUsers } = affiliateInvoices;
    const { isOwner } = currentUser;

    affiliate_managers = affiliate_managers || [];

    const managerOptions = affiliate_managers.map(({ id, name, email }) => {
      name = ((name === '' || name === ' ') ? null : name);
      return (<Option key={id} value={id}>{name || email}</Option>);
    });

    if (isOwner) {
      return (
        <Tooltip key="1" title='Select Affiliate Manager:'>
          <Select
            loading={fetchingUsers}
            key='affiliate_manager'
            showSearch
            style={{ width: '200px', marginRight: 5 }}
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

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getAffiliateInvoices, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;

    const keyword = event.target.value;
    setKeywordFilter(keyword);
    setPageNumber(1);
    getAffiliateInvoices(selectedUser);
  }, 500)

  onUserDropDownChange = (value) => {
    const { setSelectedUser, getAffiliateInvoices, setPageNumber } = this.props;
    setSelectedUser(value);
    setPageNumber(1);
    if (value){
      getAffiliateInvoices(value);
    } else {
      notification.warning({
        top: 65,
        message: 'GET SKUS',
        description: 'selected userID does not exist'
      });
    }
  }

  changeInvoiceStatus = (invoiceStatus) => {
    const { setApprovalStatusFilter, getAffiliateInvoices, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;

    setApprovalStatusFilter(invoiceStatus);
    getAffiliateInvoices(selectedUser);
  }

  onMonthChange = (date) => {
    const { setMonthFilter, setYearFilter, setPageNumber, getAffiliateInvoices, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;
    if (date){
      setMonthFilter(moment(date).format('MMMM'));
      setYearFilter(moment(date).year());
    } else {
      setMonthFilter(null);
      setYearFilter(null);
    }
    setPageNumber(1);
    getAffiliateInvoices(selectedUser);
  }

  render() {
    const { affiliateInvoices }  = this.props;
    const { pagination, total_records, invoices, fetching, users, selectedUser, fetchingUsers } = affiliateInvoices;
    const userOptions = users && users.map(({ id, name, email }) => {
      name = ((name === '' || name === ' ') ? null : name);
      return (<Option key={id} value={id}>{name || email}</Option>);
    });
    return (
      <div id='mainDivForProfitCalculationManagerInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Invoices'
          extra={[
            this.showAffiliateManagerDropdown(),
            <Tooltip key={2} title='Select User:'>
              <Select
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
            <MonthPicker key='4' format='MMMM/YYYY' onChange={this.onMonthChange} style={{width:160, marginRight:5}} placeholder='Select month' />,
            <Input key='5' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search" style={{ width: 200 }} />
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
              rowData={invoices}
              rowHeight={30}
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



