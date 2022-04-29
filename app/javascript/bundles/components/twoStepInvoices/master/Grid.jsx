import React from 'react';
import _, { round, uniq } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, DatePicker, Drawer, Modal, Typography, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { getTwoStepInvoicePDF, downloadTwoStepInvoice } from '../../../actions/utils/generatePDF';

const { Option } = Select;
const { confirm } = Modal;
const { Text } = Typography;

const url = new URL(window.location.href);
const paymentStatus = url.searchParams.get('status');

class Grid extends React.Component {

  componentDidMount() {
    const { getTwoStepInvoiceUsers, getTwoStepInvoices, resetFilters, addToFilters } = this.props || {};
    resetFilters();
    let data = {};
    if (paymentStatus) {
      data = {
        field: "statusTab",
        operator: "equal",
        value: paymentStatus
      }
    } else {
      data = {
        field: "tab",
        operator: "equal",
        value: 'All'
      }
    }
    addToFilters(data);
    getTwoStepInvoiceUsers();
    getTwoStepInvoices(true);
  }

  state = {
    previewPDF: '',
    isDrawerVisible: false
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
      headerName: 'User',
      field: 'user.loginEmail',
      width: 250,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Generated Date',
      field: 'generatedDate',
      width: 180,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { generatedDate } = data;
        if (generatedDate) {
          return `${moment(generatedDate).format('MMM DD, YYYY')}`;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Status',
      field: 'paymentStatus',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Method',
      field: 'paymentMethod',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Transaction Id',
      field: 'chargeId',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Paid Date',
      field: 'paidDate',
      width: 180,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('MMM DD, YYYY hh:mm:ss') : 'N/A')
    }, {
      headerName: 'Item Count',
      field: 'invoiceItems',
      width: 150,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { invoiceItems } = data;
        if (invoiceItems) {
          return `${invoiceItems.length}`;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Created At',
      field: 'createdAt',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Updated At',
      field: 'updatedAt',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Actions',
      width: 180,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;

        const showDownloadInvoiceButton = () => {
          return (
            <Tooltip title='Download invoice'>
              <Button
                style={{ marginRight: 5 }}
                size='small'
                onClick={() => {
                  if (data.id) {
                    this.handleDownloadInvoice(data);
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
          const [pdfDoc, previewPDF] = getTwoStepInvoicePDF(data);

          this.setState({ previewPDF });
          this.pdfDoc = pdfDoc;
        }

        const viewInvoicePDF = () => {
          return (
            <Tooltip title='View invoice'>
              <Button
                style={{ marginRight: 5 }}
                size='small'
                onClick={() => {
                  if (data.id) {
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
                <Icon type='file-text' />
              </Button>
            </Tooltip>
          );
        }

        return (
          <div>
            {showDownloadInvoiceButton()}
            {viewInvoicePDF()}
          </div>
        );
      }
    }
  ];

  handleDownloadInvoice = (invoice) => {
    downloadTwoStepInvoice(invoice);
  }

  changeInvoiceStatus = (invoiceStatus) => {
    const { addToFilters, getTwoStepInvoices } = this.props;
    const data = {
      field: "statusTab",
      operator: "equal",
      value: invoiceStatus == 'all' ? null : invoiceStatus
    }
    addToFilters(data);
    getTwoStepInvoices(true);
  }

  selectUserFilter = (id) => {
    const { addToFilters, setPagination, getTwoStepInvoices } = this.props;
    const data = {
      field: "userTab",
      operator: "equal",
      value: id
    }
    setPagination({pageNumber: 1});
    addToFilters(data);
    getTwoStepInvoices(true);
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPagination, getTwoStepInvoices } = this.props;
    setPagination({pageNumber: 1});
    setPagination({pageSize})
    getTwoStepInvoices(true);
  }

  onPageChange = (pageNumber) => {
    const { getTwoStepInvoices, setPagination } = this.props;
    setPagination({pageNumber});
    getTwoStepInvoices(true);
  }

  refreshGrid = () => {
    const { getTwoStepInvoices } = this.props;
    getTwoStepInvoices(true);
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
          bodyStyle={{ height: 'calc(100% - 56px - 110px)' }}
          style={{ marginTop: '55px' }}
          placement='right'
          closable={true}
          mask={false}
          onClose={this.clearLocalState}
          maskClosable={false}
          destroyOnClose={true}
          visible={isDrawerVisible}>
          <div style={{ height: '100%' }}>
            <iframe src={previewPDF} type='application/pdf' style={{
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
              style={{ marginRight: '20px' }}
              type='primary'
              onClick={this.clearLocalState}>
              Close
            </Button>
          </div>
        </Drawer>
      </div>
    );
  }

  setKeywordFilter = _.debounce(function (event) {
    const { addToFilters, getTwoStepInvoices } = this.props;
    const searchText = event.target.value;
    const data = {
      field: "searchText",
      operator: "contains",
      value: searchText
    }
    addToFilters(data);
    getTwoStepInvoices(true);
  }, 500)

  onDateChange = (date) => {
    const { addToFilters, setPagination, getTwoStepInvoices } = this.props;
    const data = {
      field: "date",
      operator: "equal",
      value: date
    }
    setPagination({pageNumber: 1});
    addToFilters(data);
    getTwoStepInvoices(true);
  }

  render() {
    const { pagination, total_records, invoices, fetching, users } = this.props;
    let usersList = [];
    if (users && users.length) {
      usersList = users.map(({ id, loginEmail }) => {
        return (
          <Option key={id} value={id} >
            <div style={{ fontSize: "13px" }}>{loginEmail}</div>
          </Option>
        );
      });
    }

    return (
      <div id='mainDivForTwoStepMasterInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Two Step Invoices'
          extra={[
            <Select
              key='1'
              allowClear
              style={{ width: '125px' }}
              getPopupContainer={trigger => trigger.parentNode}
              placeholder='Select Status'
              defaultValue={paymentStatus || "All"}
              onChange={this.changeInvoiceStatus}>
              <Option value='all'>All</Option>
              <Option value='paid'>Paid</Option>
              <Option value='notPaid'>Not Paid</Option>
            </Select>,
            <Select
              key='2'
              maxTagTextLength={10}
              getPopupContainer={trigger => trigger.parentNode}
              showSearch
              allowClear
              optionFilterProp='label'
              style={{ width: '200px', marginRight: 5 }}
              placeholder='Search by Users'
              onChange={this.selectUserFilter}>
              {usersList && usersList}
            </Select>,
            <DatePicker key='3' format='DD/MMMM/YYYY' onChange={this.onDateChange} style={{ width: 150, marginRight: 5 }} placeholder='Select Date' />,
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
              rowData={invoices}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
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
        {this.viewDrawerForInvoiceView()}
      </div>
    );
  }
}

export default Grid;



