import React from 'react';
import {
  Button,
  message,
  Spin,
  Pagination,
  PageHeader,
  Row,
  Col,
  Drawer,
  Tooltip,
  Icon,
  Modal
} from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';
import BlockIcon from '@material-ui/icons/Block';
import CheckCircleOutlineIcon from '@material-ui/icons/CheckCircleOutline';
import CredsDrawer from './CredsDrawer.jsx';

const { confirm } = Modal;
message.config({ top: 60 });

class BuyingCredentialsGrid extends React.Component {
  state = {
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: []
  }

  componentDidMount() {
    const { getCredentials } = this.props;
    getCredentials();
  }

  handleCredentialDelete = (id) => {
    const { deleteCredential, getCredentials } = this.props;

    confirm({
      okText: 'Delete',
      cancelText: 'Cancel',
      title: 'Are you sure you want to remove this Purchasing Site Account?',
      onOk() {
        deleteCredential(id).then(() => {
          getCredentials();
        });
      },
      onCancel() {},
    });
  };
  unblockAccount = ({id, blocked, blockedReason}) => {
    const { updateCredential, getCredentials } = this.props;

    confirm({
      okText: 'Unblock',
      cancelText: 'Cancel',
      title: `Your Purchasing Account is blocked because of ${blockedReason}`,
      onOk() {
        updateCredential({id, blocked, blockedReason: ''}).then(() => {
          getCredentials();
        });
      },
      onCancel() {},
    });
  }
  // showCredsCreateOrUpdateDrawer = (cred) => {
  //   this.setState({
  //     isDrawerVisible: true,
  //     selectedcred: cred
  //   });
  // }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    resizable: true
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  columnDefinitions = [
    {
      headerName: 'Email',
      field: 'userEmail.email',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Password',
      field: 'password',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: '2FA Secret',
      field: '2fa_Secret',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Marketplace',
      field: 'marketPlace',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Is Admin',
      field: 'admin',
      width: 80,
      cellRenderer: ({ value }) => value ? 'YES' : 'NO'
    }, {
      headerName: 'Is Prime',
      field: 'prime',
      width: 80,
      cellRenderer: ({ value }) => value ? 'YES' : 'NO'
    }, {
      headerName: 'Status',
      field: 'blocked',
      width: 80,
      cellRenderer: ({ value }) => value ? 'Blocked' : 'Active'
    }, {
      headerName: 'Blocked Reason',
      field: 'blockedReason',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Actions',
      width: 135,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { id, blocked, blockedReason } = params.data;
        return (
          <div style={{display: "flex", alignItems: "center", justifyContent: "center"}} >
            <Tooltip title='Edit Address'>
              <Button
                style={{ width: 35, marginRight: '5px' }}
                size='small'
                onClick={() => this.showCredsCreateOrUpdateDrawer(params.data.id)}
              >
                <Icon type='edit' style={{ marginLeft: '-5px' }} />
              </Button>
            </Tooltip>
            <Tooltip title='Delete Address'>
              <Button
                style={{ width: 35, marginRight: '5px' }}
                size='small'
                onClick={() => this.handleCredentialDelete(id)}
              >
                <Icon type='delete' style={{ marginLeft: '-5px' }} />
              </Button>
            </Tooltip>
            {blocked &&
              <Tooltip title="Unblock">
                <Button
                  style={{ width: 35, marginRight: '5px', color: blocked ? "red" : "green", backgroundColor: "#fff" }}
                  size='small'
                  disabled = {!blocked}
                  onClick={() => { blocked ? this.unblockAccount({id, blocked: false, blockedReason}): '' }}
                >
                  {blocked ?
                    <BlockIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20 }} /> :
                    <CheckCircleOutlineIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20 }} />
                  }
                </Button>
              </Tooltip>
            }
          </div>
        )
      }
    }
  ]

  onPageSizeChange = (current, per_page) => {
    const { setPerPage, getCredentials } = this.props;
    setPerPage(per_page);
    getCredentials();
  }

  onPageChange = (pageNumber) => {
    const { setPageNum, getCredentials } = this.props;
    setPageNum(pageNumber);
    getCredentials()
  }

  refreshGrid = () => {
    const { getCredentials, setPageNum } = this.props || {};
    setPageNum(1);
    getCredentials()
  }

  showCredsCreateOrUpdateDrawer = (credId) => {
    const { credentials } = this.props.credentials;
    const [cred] = credentials.filter((c) => c.id === credId);
    this.setState({
      isDrawerVisible: true,
      selectedCred: cred
    });
  }

  clearLocalState = () => {
    this.setState({
      isDrawerVisible: false,
      selectedCred: null
    });
  }

  renderDrawerForCredCreateOrUpdate = () => {
    const { isDrawerVisible, selectedCred } = this.state;

    return (
      <Drawer
        title={selectedCred ? `Edit Purchasing Site Credentials => ${selectedCred.userEmail.email}` : 'Add Purchasing Site Credentials '}
        width='60%'
        bodyStyle={{height: 'calc(100% - 55px)', backgroundColor: '#f0f2f5', margin: '-15px'}}
        style={{ marginTop:'55px' }}
        placement='right'
        closable={true}
        mask={true}
        onClose={this.clearLocalState}
        maskClosable={false}
        destroyOnClose={true}
        visible={isDrawerVisible}
      >
        <CredsDrawer
          selectedCred={selectedCred}
          clearLocalState={this.clearLocalState}
          {...this.props}
        />
      </Drawer>
    )
  }

  render() {
    const { form, currentUser, credentials: credentialsReducer } = this.props;
    const { credentials, pagination, total } = credentialsReducer;
    const { per_page, page_num } = pagination || {};
    const { id } = currentUser || {};

    return (
      <div id='main-div-auto-ordering-upload' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          extra={[
            <Button
              icon="plus-circle"
              onClick={() => this.showCredsCreateOrUpdateDrawer(null)}
              >
              Add Purchase Account Credentials
            </Button>
          ]}
        />
        <div className="ag-theme-balham" style={{ height: 'calc(100% - 54px - 28px)', pading: '10px' }}>
          <Spin style={{ height: '100%'}} tip="Loading ..." spinning={false}>
            <div style={{ height: '100%', margin: '0px 20px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={false}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={credentials}
                rowHeight={30}
                enableCellTextSelection={true}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
              />
            </div>
          </Spin>
        </div>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={page_num}
                defaultPageSize={per_page ? per_page : 25}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={this.onPageSizeChange}
                showQuickJumper
                total={total}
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
        {this.renderDrawerForCredCreateOrUpdate()}
      </div>
    );
  }
}

export default BuyingCredentialsGrid;
