import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, notification, Modal, Typography, Switch, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';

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
class Grid extends React.Component {
  componentDidMount() {
    console.log('THIS IS IT ', this.props);
    const { getCustomerInvoices } = this.props;
    getCustomerInvoices();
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
      width: 90,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data, node } = params;
        const { approval_date, paid_date, inbound_shipment, id } = data;
        const { user } = inbound_shipment;

        return (
          <div style={{textAlign:'center'}}>
            <Tooltip title='Edit invoice'>
              <Button
                style={{width:35}}
                size='small'
                onClick={() => {
                  this.props.history.push({
                    pathname: `/react/removal_invoices/${id}`
                  });
                }}>
                <Icon type='edit' />
              </Button>
            </Tooltip>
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

  render() {
    const { pagination, total_records, invoices, fetching } = this.props;
    
    return (
      <div id='mainDivForRemovalInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Removal Invoices'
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
      </div>
    );
  }
}

export default Grid;



