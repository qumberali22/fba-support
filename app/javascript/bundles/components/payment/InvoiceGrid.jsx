import React from 'react';
import _, { round } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, Pagination, Icon, Select, PageHeader, Checkbox, Input, Row, Col, Button, Tag } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { connect } from 'react-redux';
import * as actions from '../../actions/payment';
const { Option } = Select;

const invoiceTypes = {
  Subscription: 'SubscriptionInvoice',
  Shipment: 'ShipmentInvoice',
  Removal: 'RemovalInvoice'
};

class Grid extends React.Component {
  componentDidMount() {
    const { getPaymentInvoices } = this.props;
    getPaymentInvoices();
  }

  handleDownloadInvoice = (invoiceId) => {
    const {
      downloadSubscriptionInvoice,
      downloadShipmentInvoice,
      downloadRemovalInvoices,
      invoice: { invoices },
      getShipmentInvoiceSettingDetails,
      convertImgToBase64,
      current_user: { pdf_image_url } = {}
    } = this.props;

    const { Shipment, Removal, Subscription } = invoiceTypes;
    const { invoiceable_type: invoiceType, invoice } = invoices.find(invoice => invoice.id === invoiceId);

    switch (invoiceType) {
      case Subscription: {
        downloadSubscriptionInvoice(invoice);
        break;
      }
      case Shipment: {
        getShipmentInvoiceSettingDetails().then(({ affiliate_address }) => {
          const { title, address_line_1, address_line_2, city, state_or_province, zipcode, country } = affiliate_address || {};
          const companyAddressObj = { address_line_1, address_line_2, city, state_or_province, zipcode, country };

          let img64;
          convertImgToBase64(pdf_image_url, (base_url) => { img64 = base_url }).then(() => {
            downloadShipmentInvoice(invoiceId, { companyAddressObj, companyName: title, companyLogo: img64 });
          }).catch(() => {
            downloadShipmentInvoice(invoiceId, { companyAddressObj, companyName: title, companyLogo: img64 });
          });
        });
        break;
      }
      case Removal: {
        downloadRemovalInvoices(invoice)
        break;
      }
    }
  }

  columnDefinitions = [
    {
      headerName: 'Invoice Name',
      field: 'invoice_name',
      width: 400,
      sortable: true
    }, {
      headerName: 'Amount Due',
      field: 'amount_due',
      width: 100,
      sortable: true,
      cellRenderer: ({ value }) => value ? `$${round(value, 2).toFixed(2)}` : 'N/A'
    }, {
      headerName: 'Amount Paid',
      field: 'amount_paid',
      width: 100,
      sortable: true,
      cellRenderer: ({ value }) => {
        if (value) {
          return `$${round(value, 2).toFixed(2)}`;
        }

        return 'N/A';
      }
    }, {
      headerName: 'Tax',
      field: 'tax',
      width: 100,
      sortable: true,
      cellRenderer: ({ value }) => value ? `$${round(value, 2).toFixed(2)}` : 'N/A'
    }, {
      headerName: 'Invoice Type',
      field: 'invoiceable_type',
      width: 170,
      sortable: true,
      cellRendererFramework: ({ value }) => {
        const { Subscription, Removal, Shipment } = invoiceTypes;
        let color = 'magenta';

        switch (value) {
          case Subscription: {
            color = 'blue';
            break;
          }
          case Removal: {
            color = "red";
            break;
          }
          default: {
            color = 'magenta';
          }
        }

        return (
          <Tag color={color}>
            {value}
          </Tag>
        );
      }
    }, {
      headerName: 'Paid At',
      field: 'paid_at',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => value ? moment(value).format('MMMM DD, YYYY') : 'N/A'
    }, {
      headerName: 'Created At',
      field: 'created_at',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => value ? moment(value).format('MMMM DD, YYYY') : 'N/A'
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
    const { setPageNumber, getPaymentInvoices, setPageSize } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getPaymentInvoices();
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber, getPaymentInvoices } = this.props;
    setPageNumber(pageNumber);
    getPaymentInvoices();
  }

  onFilterChange = (value) => {
    const { setInvoiceFilter, getPaymentInvoices } = this.props;
    setInvoiceFilter(value);
    getPaymentInvoices();
  }

  onSortChange = (params) => {
    const { setSortOptions, getPaymentInvoices } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getPaymentInvoices();
  }

  handleIsPaid = ({ target: { checked } }) => {
    const { setPaidFilter, getPaymentInvoices } = this.props;
    setPaidFilter(checked);
    getPaymentInvoices();
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getPaymentInvoices } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getPaymentInvoices();
  }, 500)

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

  render() {
    const {
      invoice: {
        loading,
        invoices,
        total,
        pageNo,
        pageSize
      },
      affiliateAccountSettings
    } = this.props || {};

    const { convertingImageToBase64 } = affiliateAccountSettings || {};
    const { Subscription, Shipment, Removal } = invoiceTypes;

    return (
      <div id='mainDivForUserInvoices' style={{ height: '100%' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='All Invoices'
          extra={[
            <Checkbox
              key="2"
              style={{ marginRight: '10px' }}
              onChange={this.handleIsPaid}
            >
              Paid
            </Checkbox>,
            <Input
              key='3'
              onChange={(e) => { e.persist(); this.setKeywordFilter(e); }}
              placeholder="Search by Name"
              style={{ width: 230 }}
            />,
            <Select
              key="4"
              allowClear
              placeholder="Invoice Type"
              getPopupContainer={trigger => trigger.parentNode}
              style={{
                width: '150px',
                marginRight: '-10px'
              }}
              onChange={this.onFilterChange}
            >
              <Option key="1" value={Subscription}>Subscription</Option>
              <Option key="2" value={Shipment}>Shipment</Option>
              <Option key="3" value={Removal}>Removal</Option>
            </Select>
          ]}
        />
        <Spin tip='Loading...' spinning={loading || convertingImageToBase64}>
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
              onSortChanged={this.onSortChange}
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

const mapStateToProps = ({ payment }) => (payment);


export default connect(mapStateToProps, actions)(Grid);
