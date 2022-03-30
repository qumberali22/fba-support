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
  Modal,
  Input
} from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';
import BlockIcon from '@material-ui/icons/Block';
import CheckCircleOutlineIcon from '@material-ui/icons/CheckCircleOutline';
import CredsDrawer from './CreditCardDrawer.jsx';
import CheckIcon from '@material-ui/icons/Check';
message.config({ top: 60 });
const { confirm } = Modal;

class CreditCardsGrid extends React.Component {
  state = {
    // columnOptions: []
  }

  componentDidMount() {
    const { getCreditCards } = this.props;
    getCreditCards();
  }

  handleDeleteCard = (id) => {
    const { deleteCreditCard, getCreditCards } = this.props;

    confirm({
      okText: 'Delete',
      cancelText: 'Cancel',
      title: 'Are you sure you want to remove this Card?',
      onOk() {
        deleteCreditCard(id).then(() => {
          getCreditCards();
        });
      },
      onCancel() { },
    });
  }
  unblockCard = ({ id, blocked, blockedReason }) => {
    const { updateCreditCard, getCreditCards } = this.props;

    confirm({
      okText: 'Unblock',
      cancelText: 'Cancel',
      title: `Your card is blocked because of ${blockedReason}`,
      onOk() {
        updateCreditCard({ id, blocked, blockedReason: '' }).then(() => {
          getCreditCards();
        });
      },
      onCancel() { },
    });
  }
  setDefaultCard = (id) => {
    const { setDefaultCreditCard, getCreditCards } = this.props;

    confirm({
      okText: 'Set',
      cancelText: 'Cancel',
      title: `Are you sure, you want to set this card default`,
      onOk() {
        setDefaultCreditCard(id).then(() => {
          getCreditCards();
        });
      },
      onCancel() { },
    });
  }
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
      headerName: 'Card Holder Name',
      field: 'cardHolderName',
      width: 150,
      cellRendererFramework: (params) => {
        const { cardHolderName, isDefault } = params.data;
        return (
          <div>{cardHolderName} <span style={{ color: "green" }}>{isDefault ? "(Default)" : ""}</span></div>
        )
      }
    }, {
      headerName: 'Associated Address',
      children: [{
        headerName: 'Name',
        field: 'address.title',
        width: 100,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'Line 1',
        field: 'address.addressLine1',
        width: 100,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'Line 2',
        field: 'address.addressLine2',
        width: 100,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'Zip Code',
        field: 'address.zipCode',
        width: 80,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'City',
        field: 'address.city',
        width: 90,
        cellRenderer: ({ value }) => value ? value : 'N/A'
      }, {
        headerName: 'State',
        field: 'address.state',
        width: 70,
        cellRenderer: ({ value }) => value ? value : 'N/A'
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
      },
      ]
    },
    {
      headerName: 'Actions',
      width: 180,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { id, blocked, blockedReason } = params.data;
        return (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }} >
            <Tooltip title='Default Card'>
              <Button
                style={{ width: 35, marginRight: '5px', backgroundColor: "#fff", color: "#0000008a", border: "1px solid #d9d9d9" }}
                size='small'
                disabled={blocked}
                onClick={() => blocked ? {} : this.setDefaultCard(id)}
              >
                {blocked ? <BlockIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20 }} /> :
                  <CheckIcon style={{ marginLeft: -8, marginBottom: -5, width: 20, height: 20 }} />}
              </Button>
            </Tooltip>
            <Tooltip title='Edit Address'>
              <Button
                style={{ width: 35, marginRight: '5px' }}
                size='small'
                onClick={() => this.showCredsCreateOrUpdateDrawer(params.data)}
              >
                <Icon type='edit' style={{ marginLeft: '-5px' }} />
              </Button>
            </Tooltip>
            <Tooltip title='Delete Address'>
              <Button
                style={{ width: 35, marginRight: '5px' }}
                size='small'
                onClick={() => this.handleDeleteCard(id)}
              >
                <Icon type='delete' style={{ marginLeft: '-5px' }} />
              </Button>
            </Tooltip>
            {blocked &&
              <Tooltip title="Unblock">
                <Button
                  style={{ width: 35, marginRight: '5px', color: blocked ? "red" : "green", backgroundColor: "#fff" }}
                  size='small'
                  disabled={!blocked}
                  onClick={() => blocked ? this.unblockCard({ id, blocked: false, blockedReason }) : ''}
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
    const { setPerPage, getCreditCards } = this.props;
    setPerPage(per_page);
    getCreditCards();
  }

  onPageChange = (pageNumber) => {
    const { setPageNum, getCreditCards } = this.props;
    setPageNum(pageNumber);
    getCreditCards()
  }

  refreshGrid = () => {
    const { getCreditCards, setPageNum } = this.props || {};
    setPageNum(1);
    getCreditCards()
  }

  showCredsCreateOrUpdateDrawer = (card) => {
    this.setState({
      isDrawerVisible: true,
      selectedCard: card
    });
  }

  clearLocalState = () => {
    this.setState({
      isDrawerVisible: false,
      selectedCard: null
    });
  }

  renderDrawerForCredCreateOrUpdate = () => {
    const { isDrawerVisible, selectedCard } = this.state;

    return (
      <Drawer
        title={selectedCard ? `Edit Credit Card Credentials => ${selectedCard.cardHolderName}` : 'Add Credit Card Credentials '}
        width='60%'
        bodyStyle={{ height: 'calc(100% - 55px)', backgroundColor: '#f0f2f5', margin: '-15px' }}
        style={{ marginTop: '55px' }}
        placement='right'
        closable={true}
        mask={true}
        onClose={this.clearLocalState}
        maskClosable={false}
        destroyOnClose={true}
        visible={isDrawerVisible}
      >
        <CredsDrawer
          selectedCard={selectedCard}
          clearLocalState={this.clearLocalState}
          {...this.props}
        />
      </Drawer>
    )
  }

  render() {
    const { currentUser, creditCard } = this.props;
    const { pagination, total, cards } = creditCard;
    const { per_page, page_num } = pagination || {};
    const { id } = currentUser || {};
    return (
      <div id='main-div-auto-ordering-upload' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          // title="Vendors"
          extra={[
            <Button
              type="primary"
              icon="plus-circle"
              onClick={() => this.showCredsCreateOrUpdateDrawer(null)}
            >
              Add Credit Card
            </Button>
          ]}
        />
        <div className="ag-theme-balham" style={{ height: 'calc(100% - 54px - 28px)', pading: '10px' }}>
          <Spin style={{ height: '100%' }} tip="Loading ..." spinning={false}>
            <div style={{ height: '100%', margin: '0px 20px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={false}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={cards}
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

export default CreditCardsGrid;
