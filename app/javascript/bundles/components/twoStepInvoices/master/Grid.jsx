import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, DatePicker, Drawer, Modal, Typography, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { getRemovalInvoicePDF, downloadRemovalInvoice } from '../../../actions/utils/generatePDF';

const { MonthPicker } = DatePicker;
const { Option } = Select;
const { confirm } = Modal;
const { Text } = Typography;


class Grid extends React.Component {
  componentDidMount() {
    const { getTwoStepInvoices, setKeywordFilter } = this.props;

    const query = new URLSearchParams(this.props.location.search);
    if (query) {
      const keyword = query.get('name');
      if (keyword) setKeywordFilter(keyword);
    }

    getTwoStepInvoices();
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
      field: 'generatedAt',
      width: 180,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { generatedAt } = data;
        if (generatedAt) {
          return `${moment(generatedAt).format('MM/DD/YYYY')}`;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Status',
      field: 'isPaid',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return 'Paid';
        }
        return 'Not Paid';
      }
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
                style={{marginRight:5}}
                size='small'
                onClick={() => {
                  if (data.id){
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
          const [pdfDoc, previewPDF] = getRemovalInvoicePDF(data);
    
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
    downloadRemovalInvoice(invoice);
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getUserRemovalInvoices } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getUserRemovalInvoices();
  }

  onPageChange = (pageNumber) => {
    const { getUserRemovalInvoices,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getUserRemovalInvoices();
  }

  onSortChange = (params) => {
    const { setSortOptions, getUserRemovalInvoices } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getUserRemovalInvoices();
  }

  refreshGrid = () => {
    const { getTwoStepInvoices } = this.props;
    getTwoStepInvoices();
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

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getUserRemovalInvoices } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getUserRemovalInvoices();
  }, 500)

  onMonthChange = (date) => {
    const { setMonthFilter, setYearFilter, setPageNumber, getUserRemovalInvoices } = this.props;
    if (date){
      setMonthFilter(moment(date).format('MMMM'));
      setYearFilter(moment(date).year());
    } else {
      setMonthFilter(null);
      setYearFilter(null);
    }
    setPageNumber(1);
    getUserRemovalInvoices();
  }

  render() {
    const { pagination, total_records, invoices, fetching } = this.props;
    console.log("🚀 ~ file: Grid.jsx ~ line 323 ~ Grid ~ render ~ invoices", invoices)
    return (
      <div id='mainDivForTwoStepMasterInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Two Step Invoices'
          extra={[
            <DatePicker key='1' format='DD/MMMM/YYYY' onChange={this.onMonthChange} style={{width:150, marginRight:5}} placeholder='Select Date' />,
            <Input key='2' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search" style={{ width: 250 }} />,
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



