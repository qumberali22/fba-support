import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Switch, Tooltip, Spin, Divider, Modal, Layout, Menu, Icon, Typography, Pagination, PageHeader, Input, Row, Col, Tag, Select, Button, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const { Option } = Select;
const { Text } = Typography;
const { Header, Content, Footer, Sider } = Layout;
const { SubMenu } = Menu;
const { confirm } = Modal;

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
  componentDidMount() {
    const { getUsers } = this.props;
    getUsers();
  }

  state = {
    affiliateEmail: '',
    affiliateFirstName: '',
    affiliateLastName: '',
    affiliateText: 'Show Affiliate Managers',
    collapsed: false,
    isModalForAffiliatesOpen: false,
    selectedUserIdList: []
  };

  onCollapse = collapsed => {
    this.setState({ collapsed });
  };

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

  downloadCSVFile = (userId) => {
    const { getAffiliateCSVFile } = this.props;
    getAffiliateCSVFile(userId).then(({ payload }) => {
      if (payload && payload.file_url) {
        const { file_url } = payload;
        window.prompt("Copy to clipboard: Ctrl+C, Enter", file_url);
      }
    });
  }

  showRemoveFromAffiliate = (userId) => {
    const { removeFromAffiliateManager, getUsers } = this.props;
    confirm({
      okText: 'Yes',
      cancelText: 'No',
      title: 'Are you sure you want to remove this user from an Affiliate Manager ?',
      onOk() {
        removeFromAffiliateManager(userId).then(() => {
          getUsers();
        });
      },
      onCancel() {
      },
    });
  }

  columnDefinitions = [
    {
      width: 35,
      headerCheckboxSelection: false,
      checkboxSelection: true
    },
    {
      headerName: 'Email',
      field: 'email',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Name',
      field: 'full_name',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value.trim()) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Role',
      field: 'role.name',
      width: 100,
      cellRendererFramework: ({ value }) => {
        if (value){
          return (
            <div>
              <Tag color={value === 'Manager' ? 'red' : (value === 'Buyer' ? 'blue' : 'green')}>{value}</Tag>
            </div>
          );
        }
        return <div>N/A</div>;
      }
    }, {
      headerName: 'Affiliate',
      children: [
        {
          headerName: 'Is Affiliate Manager',
          field: 'is_affiliate_manager',
          width: 140,
          cellRendererFramework: ({ value }) => {
            if (value){
              return (
                <div style={{ textAlign: 'center' }}>
                  <Icon style={{ fontSize: '18px', marginTop: '5px' }} type="check-square" />
                </div>
              );
            }
            return (
              <div style={{ textAlign: 'center' }}>
                <Icon style={{ fontSize: '18px', marginTop: '5px' }} type="close-square" />
              </div>
            );    
          }
        }, {
          headerName: 'Total Users',
          field: 'total_affiliates',
          width: 100,
          cellRenderer: ({ value, data }) => {
            const { is_affiliate_manager } = data;
            if (is_affiliate_manager && (value || value === 0)) {
              return value;
            }
            return 'N/A'
          }
        }, {
          headerName: 'Affiliated To',
          field: 'affiliate_manager_email',
          width: 130,
          cellRenderer: ({ value, data }) => {
            const { is_affiliate_manager } = data;
            if (!is_affiliate_manager && value) {
              return value;
            }
            return 'N/A'
          }
        }
      ]
    }, {
      headerName: 'Status',
      field: 'active',
      width: 90,
      cellRenderer: ({ value }) => {
        if (value) {
          return 'Active';
        }
        return 'Inactive';
      }
    }, {
      headerName: 'Sign Up At',
      field: 'created_at',
      width: 170,
      cellRenderer: ({ value }) => {
        if (value) {
          return moment(value).format('MMM, DD YYYY hh:mm:ss')
        }
        return 'N/A';
      }
    }, {
      headerName: 'Last Login At',
      field: 'last_sign_in_at',
      width: 170,
      cellRenderer: ({ value }) => {
        if (value) {
          return moment(value).format('MMM, DD YYYY hh:mm:ss')
        }
        return 'N/A';
      }
    }, {
      headerName: 'Actions',
      width: 150,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;
        const { is_affiliate_manager, id, affiliate_manager_id } = data;

        return (
          <div>
            <Tooltip title="Impersonate">
              <a rel="nofollow" data-method="post" href={`/users/${id}/impersonate`}>
                <Button
                  style={{width:40, marginRight:5}}
                  size='small'>
                  <Icon type='user' />
                </Button>
              </a>
            </Tooltip>
            {is_affiliate_manager
            ? (
              <Tooltip title='Generate Affliate Link'>
                <Button
                  style={{width:40, marginRight:5}}
                  size='small'
                  onClick={() => this.downloadCSVFile(id)}
                  >
                  <Icon type='copy' />
                </Button>
              </Tooltip>
            )
            : null}
            {affiliate_manager_id
            ? (
              <Tooltip title='Remove From Affiliate'>
                <Button
                  style={{width:40, marginRight:5}}
                  size='small'
                  onClick={() => this.showRemoveFromAffiliate(id)}>
                  <Icon type='close-square'/>
                </Button>
              </Tooltip>
            )
            : null}
          </div>
        );
      }
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getUsers } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getUsers();
  }

  clearLocalState = () => {
    this.setState({
      isModalForAffiliatesOpen: false,
      affiliateFirstName: '',
      affiliateLastName: '',
      affiliateEmail: ''
    })
  }

  onPageChange = (pageNumber) => {
    const { getUsers, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getUsers();
  }

  onSortChange = (params) => {
    const { setSortOptions, getUsers } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getUsers();
  }

  refreshGrid = () => {
    const { getUsers } = this.props;
    getUsers();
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

  addAffiliate = () => {
    const { createAffliliateUser, getUsers } = this.props;
    const { affiliateEmail, affiliateFirstName, affiliateLastName } = this.state;

    createAffliliateUser(
      affiliateEmail,
      affiliateFirstName,
      affiliateLastName
    ).then(() => {
      this.clearLocalState();
      getUsers();
    });
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, getUsers, setPageNumber } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getUsers();
  }, 500)

  selectUsersRow = () => {
    const selectedUserIdList = [];
    this.gridApi.forEachNodeAfterFilter((node) => {
      const { data } = node;
      if (node.selected) {
        if (data.is_affiliate_manager) {
          notification.error({
            message: 'Select User',
            description: 'You cannot select this user as this is Affiliate User',
            top: 65
          });

          node.setSelected(false);
        } else if (data.affiliate_manager_id) {
          notification.error({
            message: 'Select User',
            description: 'You cannot select this user as this is already attached to affiliate',
            top: 65
          });

          node.setSelected(false);
        } else {
          selectedUserIdList.push(data.id);
        }
      }
    });

    this.setState({ selectedUserIdList });
  }

  selectUsersFilter = (selectedUserIds) => {
    this.setState({selectedUserIds});
  }

  toggleAffiliate = (showAffilate) => {
    const { getUsers, setShowAffiliateFilter } = this.props;

    if (showAffilate){
      this.setState({ affiliateText: 'Show All' });
      setShowAffiliateFilter(true);
      getUsers();
    } else {
      this.setState({ affiliateText: 'Show Affiliate Managers' });
      setShowAffiliateFilter(false);
      getUsers();
    }
  }

  handleRoleFilter = (value) => {
    const { getUsers, setRoleFilter } = this.props;
    setRoleFilter(value);
    getUsers();
  }

  handleAttachToAffiliate = (affiliateId) => {
    const { selectedUserIdList } = this.state;

    const { getUsers, attachUsersToAffiliate } = this.props;
    attachUsersToAffiliate(affiliateId, selectedUserIdList).then(() => {
      this.gridApi.deselectAll();
      getUsers();
    });
  }

  showAttachToAffiliateSelect = () => {
    const { adminUsers } = this.props;
    const { affiliate_managers } = adminUsers;
    const { selectedUserIdList } = this.state;

    if (selectedUserIdList.length) {
      return (
        <Select
          key='6'
          style={{ width: '250px', marginRight: 10 }}
          placeholder='Attach Users To Affiliate Manager'
          value={undefined}
          onChange={this.handleAttachToAffiliate}>
            {
              affiliate_managers.map(({ id, email }) => {
                return (<Option key={id} value={id}>{email}</Option>)
              })
            }
        </Select>
      );
    }

    return (
      <Tooltip key='6' title="Please first select users which you want to attach to affiliate manager">
        <Select
          style={{ width: '250px', marginRight: 10 }}
          placeholder='Attach Users To Affiliate Manager'
          value={undefined}
          disabled={true}>
            {
              affiliate_managers.map(({ id, email }) => {
                return (<Option key={id} value={id}>{email}</Option>)
              })
            }
        </Select>
      </Tooltip>
    );
  }

  rowClassRules = ({ data }) => {
    if (data.is_affiliate_manager || data.affiliate_manager_id) {
      return 'affiliated-row';
    }

    return '';
  }

  render() {
    const { adminUsers } = this.props;
    const { users, pagination, total_records, fetching, roles } = adminUsers;
    const { isModalForAffiliatesOpen, affiliateFirstName, affiliateLastName, affiliateEmail, affiliateText } = this.state;

    return (
      <div id='mainDivForAdminUsers' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        {/* <Layout style={{ height: '100%' }}>
          <Sider
            collapsible
            collapsed={collapsed}
            onCollapse={this.onCollapse}>
            <div style={{textAlign:'center', marginTop:'11px'}} className='app-layout-logo'>
              {
                collapsed ? <img  src='/assets/angle/logo-single.png'></img> : 
                <div>
                  <img width='200px' src='/assets/angle/logo.png'></img>
                  <h5 style={{color:'white', marginTop:30}}><b>{email}</b></h5>
                  <h6 style={{color:'white'}}>{`(${role.name})`}</h6>
                </div>
              }
            </div>
            <Menu style={collapsed ? {marginTop:'0px'}: {marginTop:'70px'}} theme='dark' defaultSelectedKeys={['1']} mode='inline'>
              <SubMenu key='sub0' title={<span><Icon type='user' /><span>{name}</span></span>}>
                <Menu.Item key='0' onClick={() => window.open('/users/sign_out','_self')}>Logout</Menu.Item>
              </SubMenu>
              <Menu.Item key='1'>
                <Icon type='user' />
                <span>Users</span>
              </Menu.Item>
            </Menu>
          </Sider>
          <Layout>
            <Content> */}
            <PageHeader
                style={{ height: '54px' }}
                title='Admin / Users'
                extra={[
                  this.showAttachToAffiliateSelect(),
                    <Text key='1' strong style={{marginRight:10}}>{affiliateText}</Text>,
                  <Switch key='2' style={{marginRight:5}} onChange={this.toggleAffiliate}/>,
                  <Tooltip key='3' title="Add a new affiliate Manager">
                    <Button
                      style={{marginRight: 5}}
                      onClick={() => this.setState({ isModalForAffiliatesOpen: true })}
                      icon='user-add'
                      type='primary'>
                        Affiliate Manager
                    </Button>
                  </Tooltip>,
                  <Select
                    key='4'
                    allowClear
                    style={{ width: '130px', marginRight: 10 }}
                    placeholder='Search Role'
                    onChange={this.handleRoleFilter}>
                      {
                        roles.map(({ id, name }) => {
                          return (<Option key={id} value={id}>{name}</Option>)
                        })
                      }
                  </Select>,
                  <Input key='5' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder='Search by name/email' style={{ width: 200 }} />
                ]}
              />
              <div style={{textAlign:'center'}}>
                <Divider style={{backgroundColor:'#FFFFFF', margin: '0px 0px -1px 0px'}}>
                  <h4 style={{backgroundColor:'#FFFFFF', marginBottom: '0px'}}>{`Now is ${moment().format('LL, hh:mm')}`}</h4>
                </Divider>
              </div>
              <Spin tip='Loading...' spinning={fetching}>
                <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
                  <AgGridReact
                    reactNext={true}
                    onGridReady={this.gridReady}
                    rowSelection='multiple'
                    deltaRowDataMode={false}
                    animateRows={true}
                    columnDefs={this.columnDefinitions}
                    rowData={users}
                    rowHeight={30}
                    enableCellTextSelection={true}
                    getRowNodeId={({ id }) => id}
                    pagination={false}
                    suppressRowClickSelection={true}
                    suppressPaginationPanel={true}
                    suppressScrollOnNewData={true}
                    sideBar={sideBar}
                    onSelectionChanged={this.selectUsersRow}
                    defaultColDef={this.defaultColDef}
                    onSortChanged={this.onSortChange}
                    onFilterChanged={this.onFilterChange}
                    getRowClass={this.rowClassRules}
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
                      // showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
                    />
                  </Col>
                  <Col span={1}>
                    <div>
                      <Button onClick={this.refreshGrid} key='2' type='primary' icon='reload'></Button>
                    </div>
                  </Col>
                </Row>
              </div>
              <Modal
                width='50%'
                title='Add an Affiliate Manager'
                visible={isModalForAffiliatesOpen}
                closable={false}
                destroyOnClose={true}
                maskClosable={false}
                onOk={this.addAffiliate}
                okText={fetching ? 'Adding' : 'ADD'}
                okButtonProps={fetching ? 'loading' : (affiliateEmail && (affiliateFirstName || affiliateLastName) && (/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(affiliateEmail))) ? {disabled: false} : {disabled: true}}
                onCancel={this.clearLocalState}
                cancelText='Close'>
                  <div style={{textAlign: 'center'}}>
                    <Row>
                      <Col span={12}>
                        <Input
                          key='1'
                          style={{ marginBottom: 10 }}
                          onChange={( { target }) => this.setState({ affiliateFirstName: target.value.trim() })}
                          addonBefore='First Name:'>
                        </Input>
                      </Col>
                      <Col span={12}>
                        <Input key='2'
                          style={{ marginBottom: 10, marginLeft: 5 }}
                          onChange={( { target }) => this.setState({ affiliateLastName: target.value.trim() })}
                          addonBefore='Last Name:'>
                        </Input>
                      </Col>
                      <Col span={24}>
                        <Input key='3'
                          onChange={({ target }) => this.setState({ affiliateEmail: target.value.trim() })}
                          addonBefore='Email:'></Input>
                      </Col>
                    </Row>
                  </div>
              </Modal>
            {/* </Content>
          </Layout>
        </Layout> */}
      </div>
    );
  }
}

export default Grid;



