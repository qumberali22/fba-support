import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, notification, Modal, Typography, Switch, Pagination, Icon, PageHeader, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import datePicker from '../ag-grid/datePicker';

const { confirm } = Modal;
const { Option } = Select;
const { Text } = Typography;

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
    const { getCustomerInvoices,getUsers, setApprovalStatusFilter} = this.props;
    setApprovalStatusFilter(false);
    getCustomerInvoices().then(() => {
      getUsers();
    });
  }

  state = {
    invoiceStatus: 'All Invoices',
    openModalForAmountCharge: false,
    selectedRow: {}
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

  componentDidUpdate(prevProps) {
    const { masterStorageInvoices } = this.props;
    const { fetching, invoices, updatedInvoice } = masterStorageInvoices;
    if (!fetching && this.gridApi) {
      if (invoices && invoices.length > 0) {
        if (nodeToBeUpdated && updatedInvoice && (!(isEmpty(updatedInvoice)))) {
          nodeToBeUpdated.data = updatedInvoice;
          this.gridApi.redrawRows({
            rowNodes: [nodeToBeUpdated]
          });

          nodeToBeUpdated = undefined;
          const { clearUpdatedRow } = this.props;
          clearUpdatedRow();
        }
      }
    }
  }

  updatePaidDate = (params) => {
    const newUpdatedDate = moment(params.newValue).format('LL');
    const oldDate = moment(params.oldValue).format('LL');
    if (newUpdatedDate !== oldDate) {
      const { data, colDef, node } = params;
      const { field } = colDef;
      const { id } = data;
      
      nodeToBeUpdated = node;
      const { updateInvoice } = this.props;
      updateInvoice(id,field,newUpdatedDate);
      return true;
    }

    return false;
  }

  openInvoiceEditor = (invoiceId) => {
    const win = window.open(`/react/invoices/${invoiceId}`);
    win.focus();
  }

  handleDownloadInvoice = (invoiceId) => {
    const { downloadInvoice } = this.props;

    downloadInvoice(invoiceId);
  }

  calculateTotalBalance = (selectedRow) => {
    const { data } = selectedRow;
    const { id } = data;
    if (id){
      const { calculateTotalBalance } = this.props;
      calculateTotalBalance(id).then(() => {
        const { masterStorageInvoices } = this.props;
        const { totalBalanceToCharge } = masterStorageInvoices;
        if (totalBalanceToCharge !== -1){
          this.setState({
            openModalForAmountCharge: true,
            selectedRow
          });
        }
      });
    } else {
      notification.warning({
        message: 'CALCULATE TOTAL BALANCE',
        description: 'Invoice ID does not exist',
        top: 65
      });
    }
  }

  showApproveConfirm = (invoiceId,node) => {
    if (invoiceId){
      const { updateInvoice, getCustomerInvoices } = this.props;
      confirm({
        okText: 'Yes',
        cancelText: 'No',
        title: 'Are you sure you want to approve this invoice?',
        onOk() {
          nodeToBeUpdated = node;
          updateInvoice(invoiceId,'approval_date',moment().format('LL')).then(() => {
            getCustomerInvoices();
            notification.success({
              message: 'Invoice Approval',
              description: 'Invoice approved successfully !',
              top: 65
            });
          });
        },
        onCancel() {
        },
      });
    } else {
      notification.warning({
        message: 'Invoice Approval',
        description: 'Invalid Invoice',
        top: 65
      });
    }
  }


  showUnApproveConfirm = (invoiceId, node) => {
    if (invoiceId){
      const { updateInvoice, getCustomerInvoices } = this.props;
      confirm({
        okText: 'Yes',
        cancelText: 'No',
        title: 'Are you sure you want to unapprove this invoice?',
        onOk() {
          nodeToBeUpdated = node;
          updateInvoice(invoiceId, 'approval_date', null).then(() => {
            getCustomerInvoices();
            notification.success({
              message: 'Invoice UnApproval',
              description: 'Approved unapproved successfully !',
              top: 65
            });
          });
        },
        onCancel() {
        },
      });
    } else {
      notification.warning({
        message: 'Invoice Approval',
        description: 'Invalid Invoice',
        top: 65
      });
    }
  }

  columnDefinitions = [
    {
      headerName: 'Invoice',
      field: 'name',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'User',
      field: 'bill_to',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Shipment ID',
      field: 'shipment_id',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Shipment Name',
      field: 'shipment_name',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKUs',
      field: 'inbound_shipment.sku_count',
      width: 80,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Units',
      field: 'inbound_shipment.ship_qty',
      width: 80,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Total Cost',
      field: 'ship_cost',
      width: 100,
      cellRenderer: ({ value }) => {
        return this.formatAmount(value);
      }
    }, {
      headerName: 'Created At',
      field: 'created_at',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Paid Date',
      field: 'paid_date',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },{
      headerName: 'Approval Date',
      field: 'approval_date',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },{
      headerName: 'Actions',
      width: 150,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data, node } = params;
        const { approval_date, paid_date, inbound_shipment } = data;
        const { user } = inbound_shipment;
        const { id } = data;

        const showApproveOrUnApproveButton = () => {
          if (!approval_date) {
            return (
              <Tooltip title='Approve Invoice'>
                <Button
                  style={{width:35}}
                  size='small'
                  onClick={() => this.showApproveConfirm(id,node)}>
                  <Icon type='check-circle'/>
                </Button>
              </Tooltip>
            )
          }
          if (!paid_date){
            return (
              <Tooltip title='Unapprove Invoice'>
                <Button
                  style={{width:35,marginRight:5}}
                  size='small'
                  onClick={() => this.showUnApproveConfirm(id,node)}>
                  <Icon type="close-square" />
                </Button>
              </Tooltip>
            )
          }
        }

        const showEditableButton = () => {
          if (!approval_date) {
            return (
              <Tooltip title='Edit invoice'>
                <Button
                  style={{width:35, marginRight:5}}
                  size='small'
                  onClick={() => {
                    this.openInvoiceEditor(id);
                  }}>
                  <Icon type='edit' />
                </Button>
              </Tooltip>
            );
          }
          return null;
        }

        const showChargeAmountButton = () => {
          if (approval_date && (!paid_date)) {
            return (
              <Tooltip title='Charge Amount'>
                <Button
                  style={{ width:35 }}
                  size='small'
                  onClick={() => this.calculateTotalBalance(node)}>
                  <Icon type='dollar' />
                </Button>
              </Tooltip>
            );
          }
          return null;
        }

        return (
          <div>
            <Tooltip title='Download invoice'>
              <Button
                style={{width:35,marginRight:5}}
                size='small'
                onClick={() => {
                  this.handleDownloadInvoice(id);
                }}
                >
                <Icon type='download' />
              </Button>
            </Tooltip>
            {showEditableButton()}
            {showApproveOrUnApproveButton()}
            {showChargeAmountButton()}
          </div>
        );
      }
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getCustomerInvoices } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getCustomerInvoices();
  }

  onPageChange = (pageNumber) => {
    const { getCustomerInvoices,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getCustomerInvoices();
  }

  onSortChange = (params) => {
    const { setSortOptions, getCustomerInvoices } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getCustomerInvoices();
  }

  refreshGrid = () => {
    const { getCustomerInvoices } = this.props;
    getCustomerInvoices();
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

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getCustomerInvoices } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getCustomerInvoices();
  }, 500)

  selectUserFilter = (userId) => {
    const { setUserFilter, setPageNumber, getCustomerInvoices } = this.props;

    setUserFilter(Number(userId));
    setPageNumber(1);
    getCustomerInvoices();
  }

  toggleInvoiceStatus = (isStatusForInvoiceWaiting) => {
    const { setApprovalStatusFilter, getCustomerInvoices } = this.props;

    if (isStatusForInvoiceWaiting){
      this.setState({invoiceStatus:'Waiting for Approval'});
      setApprovalStatusFilter(true);
      getCustomerInvoices();
    } else {
      this.setState({invoiceStatus:'All Invoices'});
      setApprovalStatusFilter(false);
      getCustomerInvoices();
    }
  }

  confirmChargePayment = () => {
    const { masterStorageInvoices, confirmPayment, updateInvoice } = this.props;
    const { totalBalanceToCharge } = masterStorageInvoices;
    const { selectedRow } = this.state;
  
    const { data } = selectedRow;
    const { inbound_shipment, id } = data || {};
    const { user } = inbound_shipment || {};

    confirmPayment(totalBalanceToCharge,user.id).then(({success}) => {
      if (success){
        nodeToBeUpdated = selectedRow;
        updateInvoice(id, 'paid_date', moment().format('LL')).then(() => {
          this.closeModalForChargeAmount();
        });
      } else {
        this.closeModalForChargeAmount();
      }
    });
  }

  closeModalForChargeAmount = () => {
    this.setState({
      openModalForAmountCharge: false,
      selectedRow: {}
    });
    const { clearChargingAmount } = this.props;
    clearChargingAmount();
  }

  render() {
    const { masterStorageInvoices } = this.props;
    const { users, pagination, total_records, invoices, fetching, totalBalanceToCharge } = masterStorageInvoices;
    const { invoiceStatus, openModalForAmountCharge, selectedRow } = this.state;
    const { data } = selectedRow;
    const { inbound_shipment } = data || {}; 
    const { user } = inbound_shipment || {};
    const { full_name } = user || {};

    let usersList = [];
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
      <div id='mainDivForMasterStorageInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Storage Invoices'
          extra={[
            <Text key='1' strong style={{marginRight:10}}>{invoiceStatus}</Text>,
            <Switch key='2' style={{marginRight:5}} onChange={this.toggleInvoiceStatus}/>,
            <Select
                key='3'
                maxTagTextLength={10}
                showSearch
                allowClear
                optionFilterProp='children'
                style={{ width: '200px', marginRight: 10 }}
                placeholder='Search by Users'
                onChange={this.selectUserFilter}>
                {usersList && usersList}
            </Select>,
            <Input key='4' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search by Invoice/ShipmentID/Shipment Name" style={{ width: 330 }} />,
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
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
        <Modal
          width='50%'
          title='Create Charge'
          visible={openModalForAmountCharge}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          onOk={this.confirmChargePayment}
          okText={fetching ? 'Charging' : 'Charge'}
          okButtonProps={fetching && {loading}}
          onCancel={this.closeModalForChargeAmount}
          cancelText='Close'>
            <div>
              <h4>{`You are about to charge the following invoice amount from user ${full_name}`}</h4>
              <p style={{fontSize: '20px'}}><b>Invoice amount</b>{`: $${totalBalanceToCharge}`}</p>
            </div>
        </Modal>
      </div>
    );
  }
}

export default Grid;



