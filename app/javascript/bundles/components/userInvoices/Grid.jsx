import React from 'react';
import _, { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, Pagination, Icon, PageHeader, Input, Row, Col, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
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
    const { getUserInvoices } = this.props;
    getUserInvoices();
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

  handleDownloadInvoice = (invoiceId) => {
    const { downloadInvoice, getShipmentInvoiceSettingDetails, current_user: { pdf_image_url } = {}, convertImgToBase64 } = this.props || {};
    getShipmentInvoiceSettingDetails().then(({ affiliate_address }) => {
      const { title, address_line_1, address_line_2, city, state_or_province, zipcode, country } = affiliate_address || {};
      const companyAddressObj = { address_line_1, address_line_2, city, state_or_province, zipcode, country };

      let img64;
      convertImgToBase64(pdf_image_url, (base_url) => { img64 = base_url }).then(() => {
        downloadInvoice(invoiceId, { companyAddressObj, companyName: title, companyLogo: img64 });
      }).catch(() => {
        downloadInvoice(invoiceId, { companyAddressObj, companyName: title, companyLogo: img64 });
      });
    });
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
      headerName: 'Total Invoice Cost',
      field: 'total',
      width: 130,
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
      headerName: 'Approval Date',
      field: 'approval_date',
      width: 200,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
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
    const { setPageNumber, setPageSize, getUserInvoices } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getUserInvoices();
  }

  onPageChange = (pageNumber) => {
    const { getUserInvoices, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getUserInvoices();
  }

  onSortChange = (params) => {
    const { setSortOptions, getUserInvoices } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getUserInvoices();
  }

  refreshGrid = () => {
    const { getUserInvoices } = this.props;
    getUserInvoices();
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
    const { affiliateAccountSettings, userInvoices } = this.props || {};
    const { pagination, total_records, invoices, fetching } = userInvoices || {};
    const { convertingImageToBase64 } = affiliateAccountSettings || {};

    return (
      <div id='mainDivForUserInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='User Invoices'
          extra={[
            <Input key='1' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search by Invoice/ShipmentID/Shipment Name" style={{ width: 330 }} />,
          ]}
        />
        <Spin tip='Loading...' spinning={fetching || convertingImageToBase64}>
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
              sideBar={sideBar}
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
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    );
  }
}

export default Grid;



