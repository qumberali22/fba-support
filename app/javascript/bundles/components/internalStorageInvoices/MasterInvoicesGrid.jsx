import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, DatePicker, Drawer, Modal, Tag, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { getRemovalInvoicePDF, downloadRemovalInvoice } from '../../actions/utils/generatePDF';

const { MonthPicker } = DatePicker;
const { Option } = Select;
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
    const { getMasterStorageInvoices, getUsers } = this.props;
    getMasterStorageInvoices();
    getUsers();
  }

  componentDidUpdate() {
    const { fetching, storageInvoices, updatedInvoice } = this.props;
    if (!fetching && this.gridApi) {
      if (storageInvoices && storageInvoices.length > 0) {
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

  state = {
    previewPDF: '',
    isDrawerVisible: false,
    openModalForAmountCharge: false,
    selectedRow: {},
    totalBalanceToCharge: -1
  }

  changeInvoiceStatus = (invoiceStatus) => {
    const { setApprovalStatusFilter, getMasterStorageInvoices } = this.props;
    setApprovalStatusFilter(invoiceStatus);
    getMasterStorageInvoices();
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  formatAmountForBalance = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `${value}`;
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

  showApproveConfirm = (invoiceId,node) => {
    if (invoiceId){
      const { updateRemovalInvoiceApprovedDate } = this.props;
      confirm({
        okText: 'Yes',
        cancelText: 'No',
        title: 'Are you sure you want to approve this invoice?',
        onOk() {
          nodeToBeUpdated = node;
          updateRemovalInvoiceApprovedDate(invoiceId, moment().format('LL')).then(() => {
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
      const { updateRemovalInvoiceApprovedDate } = this.props;
      confirm({
        okText: 'Yes',
        cancelText: 'No',
        title: 'Are you sure you want to unapprove this invoice?',
        onOk() {
          nodeToBeUpdated = node;
          updateRemovalInvoiceApprovedDate(invoiceId, null).then(() => {
            notification.success({
              message: 'Invoice UnApproval',
              description: 'Invoice unapproved successfully !',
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

  calculateTotalInvoiceBalance = (removal_box_invoices) => {
    let totalUnitsAmount = 0;
    let totalBoxAmount = 0;
    removal_box_invoices.map(({ units_amount, box_amount}) => {
      totalUnitsAmount = totalUnitsAmount + units_amount;
      totalBoxAmount = totalBoxAmount + box_amount;
    });
    return this.formatAmountForBalance(totalUnitsAmount + totalBoxAmount);
  }

  columnDefinitions = [
    {
      headerName: 'Name',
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
      headerName: 'Status',
      field: 'status',
      width: 80,
      cellRendererFramework: ({value}) => {
        return (
          <div>
            {value ? 
              <Tag color={value === 'Closed' ? '#FF4A4A':'#516AE8'}>{value}</Tag> : 'N/A'
            }
          </div>
        );
      }
    },{
      headerName: 'User',
      field: 'user_name',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Locations',
      field: 'locations',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value && value.length) {
          return value.toString();
        }
        return 'N/A';
      }
    }, {
      headerName: 'Month',
      field: 'month',
      width: 150,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { month, year } = data;
        if (month && year) {
          return `${month}, ${year}`;
        }
        return 'N/A';
      }
    },{
      headerName: 'Approval Date',
      field: 'approval_date',
      width: 170,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('MMM DD, YYYY hh:mm:ss') : 'N/A')
    }, {
      headerName: 'Paid Date',
      field: 'paid_at',
      width: 170,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('MMM DD, YYYY hh:mm:ss') : 'N/A')
    }, {
      headerName: 'Created At',
      field: 'created_at',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Updated At',
      field: 'updated_at',
      sortable: true,
      width: 160,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },{
      headerName: 'Actions',
      width: 155,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data, node } = params;
        const { id, status, paid_at, approval_date, removal_box_invoices, name, user_name, created_at } = data;
        
        const showDownloadInvoiceButton = () => {
          return (
            <Tooltip title='Download invoice'>
              <Button
                style={{marginRight:5}}
                size='small'
                onClick={() => {
                  if (id){
                    this.handleDownloadInvoice(name, user_name, created_at, removal_box_invoices);
                  } else {
                    notification.error({
                      message: 'PREVIEW INVOICE',
                      description: 'InvoiceID does not exist !',
                      top: 60
                    });
                  }
                }}
                >
                <Icon type='download' />
              </Button>
            </Tooltip>
          );
        }
      
        const previewPDF = () => {
          const [pdfDoc, previewPDF] = getRemovalInvoicePDF({
            invoiceName: name,
            userName: user_name,
            createdAt: created_at,
            removalBoxInvoices: removal_box_invoices
          });
    
          this.setState({ previewPDF });
          this.pdfDoc = pdfDoc;
        }

        const viewInvoicePDF = () => {
          return (
            <Tooltip title='View invoice'>
              <Button
                style={{marginRight:5}}
                size='small'
                onClick={() => {
                    if (id){
                      previewPDF();
                      this.setState({
                        isDrawerVisible: true
                      })
                    } else {
                      notification.error({
                        message: 'DOWNLOAD INVOICE',
                        description: 'InvoiceID does not exist !',
                        top: 60
                      });
                    }
                  }}>
                <Icon type='file-text'/>
              </Button>
            </Tooltip>
          );
        }

        const showApproveOrUnApproveButton = () => {
          if (status === 'Closed' && (!approval_date)) {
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
          if (status === 'Closed' && (!paid_at)){
            return (
              <Tooltip title='Unapprove Invoice'>
                <Button
                  style={{marginRight:5}}
                  size='small'
                  onClick={() => this.showUnApproveConfirm(id,node)}>
                  <Icon type="close-square" />
                </Button>
              </Tooltip>
            )
          }
        }

        const showChargeAmountButton = () => {
          if (approval_date && (!paid_at)) {
            return (
              <Tooltip title='Charge Amount'>
                <Button
                  size='small'
                  onClick={() => {
                    if (id){
                      const totalAmount = this.calculateTotalInvoiceBalance(removal_box_invoices);
                      if (totalAmount !== -1){
                        this.setState({
                          openModalForAmountCharge: true,
                          selectedRow: node,
                          totalBalanceToCharge: totalAmount
                        });
                      } else {
                        notification.error({
                          message: 'CHARGE INVOICE',
                          description: `Unable to calculate balance for invoiceID ${id} !`,
                          top: 60
                        });
                      }
                    } else {
                      notification.warning({
                        message: 'CHARGE INVOICE',
                        description: 'InvoiceID does not exist !',
                        top: 60
                      });
                    }
                  }}>
                  <Icon type='dollar' />
                </Button>
              </Tooltip>
            );
          }
          return null;
        }

        return (
          <div>
            {showDownloadInvoiceButton()}
            {viewInvoicePDF()}
            {showApproveOrUnApproveButton()}
            {showChargeAmountButton()}
          </div>
        );
      }
    }
  ];

  handleDownloadInvoice = (name, user_name, created_at, removal_box_invoices) => {
    downloadRemovalInvoice({
      invoiceName: name,
      userName: user_name,
      createdAt: created_at,
      removalBoxInvoices: removal_box_invoices
    });
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getMasterStorageInvoices } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getMasterStorageInvoices();
  }

  onPageChange = (pageNumber) => {
    const { getMasterStorageInvoices,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getMasterStorageInvoices();
  }

  onSortChange = (params) => {
    const { setSortOptions, getMasterStorageInvoices } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getMasterStorageInvoices();
  }

  refreshGrid = () => {
    const { getMasterStorageInvoices } = this.props;
    getMasterStorageInvoices();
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

  clearLocalState = () => {
    this.setState({
      previewPDF: '',
      isDrawerVisible: false
    });
  }

  viewDrawerForInvoiceView = () => {
    const { isDrawerVisible, previewPDF } = this.state;
    return (
      <div>
        <Drawer
          title='Invoice'
          width='50%'
          bodyStyle={{height:'calc(100% - 56px - 110px)'}}
          style={{marginTop:'55px'}}
          placement='right'
          closable={true}
          mask={false}
          onClose={this.clearLocalState}
          maskClosable={false}
          destroyOnClose={true}
          visible={isDrawerVisible}>
            <div style={{height:'100%'}}>
              <iframe src={ previewPDF } type='application/pdf' style={{
                  overflow: 'auto',
                  width: '100%',
                  height: '100%'
                }} internalinstanceid='30' >
              </iframe>              
            </div>
            <div
              style={{
                height: '110px',
                position: 'absolute',
                bottom: 0,
                width: '100%',
                borderTop: '1px solid #e8e8e8',
                padding: '10px 16px',
                textAlign: 'right',
                left: 0,
                background: '#fff',
                borderRadius: '0 0 4px 4px',
              }}>
              <Button
                style={{marginRight:'20px'}}
                type='primary'
                onClick={this.clearLocalState}>
                Close
              </Button>
            </div>
        </Drawer>
      </div>
    );
  }

  selectUserFilter = (userId) => {
    const { setUserFilter, setPageNumber, getMasterStorageInvoices } = this.props;

    setUserFilter(Number(userId));
    setPageNumber(1);
    getMasterStorageInvoices();
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getMasterStorageInvoices } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getMasterStorageInvoices();
  }, 500)

  onMonthChange = (date) => {
    const { setMonthFilter, setYearFilter, setPageNumber, getMasterStorageInvoices } = this.props;
    if (date){
      setMonthFilter(moment(date).format('MMMM'));
      setYearFilter(moment(date).year());
    } else {
      setMonthFilter(null);
      setYearFilter(null);
    }
    setPageNumber(1);
    getMasterStorageInvoices();
  }

  closeModalForChargeAmount = () => {
    this.setState({
      openModalForAmountCharge: false,
      selectedRow: {},
      totalBalanceToCharge: -1
    });
  }

  confirmChargePayment = () => {
    const { updateRemovalInvoicePaidDate, confirmPayment } = this.props;
    const { totalBalanceToCharge, selectedRow } = this.state;
  
    const { data } = selectedRow;
    const { id, user_id } = data || {};

    confirmPayment(totalBalanceToCharge,user_id).then(({success}) => {
      if (success){
        nodeToBeUpdated = selectedRow;
        updateRemovalInvoicePaidDate(id, moment().format('LL')).then(() => {
          this.closeModalForChargeAmount();
        });
      } else {
        this.closeModalForChargeAmount();
      }
    });
  }

  viewModalForChargeAmount = () => {
    const { openModalForAmountCharge, selectedRow, totalBalanceToCharge } = this.state;
    const { fetching } = this.props;
    const { data } = selectedRow || {};
    const { user_name } = data || {};
    return (
      <div>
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
              <h4>{`You are about to charge the following invoice amount from user ${user_name}`}</h4>
              <p style={{fontSize: '20px'}}><b>Invoice amount</b>{`: $${totalBalanceToCharge}`}</p>
            </div>
        </Modal>
      </div>
    );
  }

  render() {
    const { pagination, totalRecords, storageInvoices, fetching, users } = this.props;
    const { pageNumber, pageSize } = pagination || {};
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
            <Select
                key='1'
                allowClear
                style={{ width: '125px' }}
                placeholder='Select Status'
                onChange={this.changeInvoiceStatus}>
                  <Option value='Open'>Open</Option>
                  <Option value='Closed'>Closed</Option>
            </Select>,
            <Select
                key='2'
                maxTagTextLength={10}
                showSearch
                allowClear
                optionFilterProp='children'
                style={{ width: '200px', marginRight: 5 }}
                placeholder='Search by Users'
                onChange={this.selectUserFilter}>
                {usersList && usersList}
            </Select>,
            <MonthPicker key='3' format='MMMM/YYYY' onChange={this.onMonthChange} style={{width:160, marginRight:5}} placeholder='Select month' />,
            <Input key='4' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search" style={{ width: 250 }} />,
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
              rowData={storageInvoices}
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
                current={pageNumber}
                defaultPageSize={pageSize}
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
                <Button onClick={this.refreshGrid} key='2' type='primary' icon='reload'></Button>
              </div>
            </Col>
          </Row>
        </div>
        {this.viewDrawerForInvoiceView()}
        {this.viewModalForChargeAmount()}
      </div>
    );
  }
}

export default Grid;



