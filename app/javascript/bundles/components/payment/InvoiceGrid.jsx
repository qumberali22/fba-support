import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, Pagination, Icon, PageHeader, Input, Row, Col, Button, Tag } from 'antd';
import { AgGridReact } from 'ag-grid-react';

class Grid extends React.Component {
  componentDidMount() {
    const { invoiceProps } = this.props;
    const { getPaymentInvoices } = invoiceProps;
    getPaymentInvoices();
  }

  handleDownloadInvoice = (invoiceId) => {
    const { invoiceProps } = this.props;
    const {
      downloadSubscriptionInvoice,
      payment: {
        invoice: { invoices }
      }
    } = invoiceProps;
    
    const invoiceToDownload = invoices.find(invoice => invoice.id === invoiceId);
    downloadSubscriptionInvoice(invoiceToDownload);
  }

  columnDefinitions = [
    {
      headerName: 'Invoice Name',
      field: 'invoice_name',
      width: 400,
      sortable: true
    }, {
      headerName: 'Description',
      field: 'description',
      width: 250
    }, {
      headerName: 'Amount Due',
      field: 'amount_due',
      width: 100,
      sortable: true,
      cellRenderer: ({ value}) => value ? `$${round(value).toFixed(2)}` : 'N/A'
    }, {
      headerName: 'Amount Paid',
      field: 'amount_paid',
      width: 100,
      sortable: true,
      cellRenderer: ({ value}) => value ? `$${round(value).toFixed(2)}` : 'N/A'
    }, {
      headerName: 'Invoice Type',
      field: 'invoice_type',
      width: 170,
      sortable: true,
      cellRendererFramework: ({ value }) => (
        <Tag color="magenta">
          {value.toUpperCase()}
        </Tag>
      )
    }, {
      headerName: 'Invoice From',
      field: 'invoice_from',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => value ? moment(value).format('MMMM DD, YYYY') : 'N/A'
    }, {
      headerName: 'Invoice To',
      field: 'invoice_to',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => value ? moment(value).format('MMMM DD, YYYY') : 'N/A'
    }, {
      headerName: 'Status',
      field: 'status',
      width: 80,
      sortable: true,
      cellRendererFramework: ({ value }) => (
        <Tag color="purple">
          {value.toUpperCase()}
        </Tag>
      )
    }, {
      headerName: 'Actions',
      width: 70,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({ data }) => {
        const { id } = data;
        return (
          <div style={{ textAlign: 'center' }}>
            <Tooltip title='Download invoice'>
              <Button
                style={{ width: 35, marginRight: 5 }}
                size='small'
                onClick={() => {
                  this.handleDownloadInvoice(id);
                }}
                >
                <Icon type='download' />
              </Button>
            </Tooltip>
          </div>
        );
      }
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { invoiceProps: { setPageNumber, getPaymentInvoices, setPageSize } } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getPaymentInvoices();
  }

  onPageChange = (pageNumber) => {
    const { invoiceProps: { setPageNumber, getPaymentInvoices } } = this.props;
    setPageNumber(pageNumber);
    getPaymentInvoices();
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
    const { setKeywordFilter, setPageNumber, getUserInvoices } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getUserInvoices();
  }, 500)

  render() {
    const { invoiceProps } = this.props;
    const {
      payment: {
        loading,
        invoice: {
          invoices,
          total,
          pageNo,
          pageSize
        }
      }
    } = invoiceProps;

    return (
      <div id='mainDivForUserInvoices' style={{ height: '100%' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Subscription Invoices'
        />
        <Spin tip='Loading...' spinning={loading}>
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
              defaultColDef={this.defaultColDef}
            />
          </div>
        </Spin>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
          <Row gutter={24}>
            <Col span={24}>
              <Pagination
                style={{ float: 'right' }}
                current={pageNo}
                defaultPageSize={pageSize}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={this.onPageSizeChange}
                showQuickJumper
                total={total}
                onChange={this.onPageChange}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
          </Row>
        </div>
      </div>
    );
  }
}

export default Grid;
