import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, DatePicker, Drawer, Tag, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { getStorageInvoicePDF, downloadStorageInvoice } from '../../actions/utils/generatePDF';

const { Option } = Select;

const { MonthPicker } = DatePicker;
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

    const { getUserStorageInvoices, getWarehouses, setKeywordFilter } = this.props;

    console.log(this.props.location.search)
    const query = new URLSearchParams(this.props.location.search);
    // if (query.includes('name=')) {
    let filterName = query.get('name')
    setKeywordFilter(filterName)
    // }
    getWarehouses();
    getUserStorageInvoices();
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
      headerName: 'Name',
      field: 'name',
      width: 300,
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
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {value ?
              <Tag color={value === 'Closed' ? '#FF4A4A' : '#516AE8'}>{value}</Tag> : 'N/A'
            }
          </div>
        );
      }
    }, {
      headerName: 'User',
      field: 'user_name',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Warehouse',
      field: 'locations',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value && value.length) {
          const warehouse = (value[0].warehouse && value[0].warehouse.name || 'N/A')
          return warehouse;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Locations',
      field: 'locations',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value && value.length) {
          const locationsList = value.map(({ pallet, row }) => {
            return `${row}${pallet}`;
          });
          return locationsList.toString();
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
    }, {
      headerName: 'Actions',
      width: 85,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;
        const { id, locations, created_at, name, user_name } = data;
        const showDownloadInvoiceButton = () => {
          return (
            <Tooltip title='Download invoice'>
              <Button
                style={{ marginRight: 5 }}
                size='small'
                onClick={() => {
                  if (id) {
                    this.handleDownloadInvoice(id);
                  } else {
                    notification.error({
                      message: 'DOWNLOAD INVOICE',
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

        const previewPDF = (invoiceId) => {
          const { getStorageInvoice } = this.props;
          getStorageInvoice(invoiceId).then((data) => {
            const { payload } = data || {};
            const { storage_invoice } = payload || {};

            const [pdfDoc, previewPDF] = getStorageInvoicePDF(storage_invoice);

            this.setState({ previewPDF, isDrawerVisible: true });
            this.pdfDoc = pdfDoc;
          });
        }

        const viewInvoicePDF = () => {
          return (
            <Tooltip title='View invoice'>
              <Button
                style={{ marginRight: 5 }}
                size='small'
                onClick={() => {
                  if (id) {
                    previewPDF(id);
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

  handleDownloadInvoice = (invoiceId) => {
    const { getStorageInvoice } = this.props;
    getStorageInvoice(invoiceId).then((data) => {
      const { payload } = data || {};
      const { storage_invoice } = payload || {};

      downloadStorageInvoice(storage_invoice);
    });
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getUserStorageInvoices } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getUserStorageInvoices();
  }

  onPageChange = (pageNumber) => {
    const { getUserStorageInvoices, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getUserStorageInvoices();
  }

  onSortChange = (params) => {
    const { setSortOptions, getUserStorageInvoices } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getUserStorageInvoices();
  }

  refreshGrid = () => {
    const { getUserStorageInvoices } = this.props;
    getUserStorageInvoices();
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
    const { setKeywordFilter, setPageNumber, getUserStorageInvoices } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getUserStorageInvoices();
  }, 500)

  onMonthChange = (date) => {
    const { setMonthFilter, setYearFilter, setPageNumber, getUserStorageInvoices } = this.props;
    if (date) {
      setMonthFilter(moment(date).format('MMMM'));
      setYearFilter(moment(date).year());
    } else {
      setMonthFilter(null);
      setYearFilter(null);
    }
    setPageNumber(1);
    getUserStorageInvoices();
  }

  setWarehouseFilter = (value) => {
    const { setWarehouseFilter, setPageNumber, getUserStorageInvoices } = this.props;
    setWarehouseFilter(Number(value));
    setPageNumber(1);
    getUserStorageInvoices();
  }

  render() {
    const { pagination, total_records, invoices, warehouses, fetching, fetchingWarehouses, filters } = this.props;
    const warehousesOptions = warehouses.map(({ warehouse_id, name }) => <Option key={warehouse_id}>{name}</Option>);
    console.log(filters[0]?.value)
    // console.log('JSON PARSING: ', JSON.parse('name=Storage+Invoice+-+Aakar+Jain+-+January%2F2020'))




    return (
      <div id='mainDivForUserStorageInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Storage Invoices'
          extra={[
            <Select
              key='warehouse-filter'
              maxTagTextLength={10}
              showSearch
              allowClear
              loading={fetchingWarehouses}
              optionFilterProp='children'
              style={{ width: '200px', marginRight: '5px' }}
              placeholder='Search by Warehouse'
              onChange={this.setWarehouseFilter}>
              {warehousesOptions}
            </Select>,
            <MonthPicker key='month-filter' format='MMMM/YYYY' onChange={this.onMonthChange} style={{ width: 150, marginRight: 5 }} placeholder='Select month' />,
            <Input key='keyword-filter' defaultValue={filters[0]?.value} onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search" style={{ width: 250 }} />,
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



