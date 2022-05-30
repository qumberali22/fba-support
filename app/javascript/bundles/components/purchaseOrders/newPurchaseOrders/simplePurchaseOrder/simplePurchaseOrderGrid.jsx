import PropTypes from 'prop-types';
import React from 'react';
import moment from 'moment';
import _, { isEmpty, round, upperCase } from 'lodash';
import { Link } from "react-router-dom";
import { AgGridReact } from 'ag-grid-react';
import { Tooltip, Popover, Tag, Form, Input, Spin, Pagination, Button, Select, PageHeader, DatePicker, Divider, Upload, message, Icon, Col, Row } from 'antd';

const { Option } = Select;

const defaultColDef = {
  singleClickEdit: true,
  resizable: true,
  sortable: true,
  sortingOrder: ['desc', 'asc']
}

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
    const { getSimplePurchaseOrders, getVendors } = this.props;
    getSimplePurchaseOrders();
    getVendors();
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

  displayHeaderInfoForSimplePO = () => {
    return (
      <div style={{ height: '80px' }}>
        <h4>Step 2: Purchase Order Review (This will not be visible to Warehouse for Prep & Pack)</h4>

        <p style={{ textAlign: 'center', marginTop: '20px' }}>
          Once you finish your upload, click on the vendor name below to view your PO.
          You can review here your PO
        </p>
        <p style={{ textAlign: 'center', marginTop: '-12px' }}>
          before submitting to verify
          BuyBox information has not changed. Once you verify all information, click <b>Send</b>
        </p>
        <Divider style={{ marginTop: '-12px', border: '1px solid' }} />
      </div>
    );
  }

  selectVendorFilterForSimplePO = (vendorId) => {
    const { setVendorNameFilter, setPageNumber, getSimplePurchaseOrders } = this.props;
    setVendorNameFilter(Number(vendorId));
    setPageNumber(1);
    getSimplePurchaseOrders();
  }

  onKeywordFilterChange = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getSimplePurchaseOrders } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getSimplePurchaseOrders();
  }, 500)

  displayFiltersForSimplePO = () => {
    const { fetchingForVendors } = this.props;
    let vendorNamesList = [];
    const { vendors } = this.props;
    if (vendors && vendors.length) {
      vendorNamesList = vendors.map(({ id, name }) => {
        return <Option key={id}>{name}</Option>;
      });
    }
    return (
      <div style={{ height: '40px', float: 'right', marginTop: '20px' }}>
        <Select
          loading={fetchingForVendors}
          getPopupContainer={trigger => trigger.parentNode}
          key='1'
          allowClear
          showSearch
          optionFilterProp='children'
          style={{ width: '250px' }}
          placeholder='Select Vendors'
          onChange={this.selectVendorFilterForSimplePO}>
          {vendorNamesList}
        </Select>
      </div>
    );
  }

  renderGridContentForSimplePO = () => {
    return (
      <div style={{ height: '100%', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
        {this.displayHeaderInfoForSimplePO()}
        {this.displayFiltersForSimplePO()}
        {this.displayGridForSimplePO()}
      </div>
    );
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  showDetailsForPurchaseOrder = (vendorId, vendorName) => {
    this.props.history.push({
      pathname: `/react/pos/${vendorId}`
    });
  }

  columnDefinitions = [
    {
      headerName: 'Vendor',
      field: 'name',
      width: 260,
      cellRendererFramework: ({ data, value }) => {
        if (value) {
          const { id, name } = data;
          return <div>
            <Link target="_blank" style={{ fontSize: '13px' }} to={`/react/pos/${id}`}>{name}</Link>
          </div>;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKU',
      children: [
        {
          headerName: 'Uploaded',
          field: 'po_order_skus_info',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value >= 0) {
              return value;
            }
            return 'N/A';
          }
        }, {
          headerName: 'Reorders',
          field: 'auto_po_order_skus_info',
          width: 135,
          cellRenderer: ({ value }) => {
            if (value >= 0) {
              return value;
            }
            return 'N/A';
          }
        }
      ],
    }, {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Uploaded',
          field: 'po_order_qty_info',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value >= 0) {
              return value;
            }
            return 'N/A';
          }
        }, {
          headerName: 'Reorders',
          field: 'auto_po_order_qty_info',
          width: 135,
          cellRenderer: ({ value }) => {
            if (value >= 0) {
              return value;
            }
            return 'N/A';
          }
        }
      ],
    }, {
      headerName: 'Cost',
      children: [
        {
          headerName: 'Uploaded',
          field: 'po_order_costs_info',
          width: 100,
          cellRenderer: ({ value }) => this.formatAmount(value)
        }, {
          headerName: 'Reorders',
          field: 'auto_po_order_costs_info',
          width: 135,
          cellRenderer: ({ value }) => this.formatAmount(value)
        }
      ],
    }, {
      headerName: 'Profit',
      children: [
        {
          headerName: 'Uploaded',
          field: 'po_order_profit_info',
          width: 100,
          cellRenderer: ({ value }) => this.formatAmount(value)
        }, {
          headerName: 'Reorders',
          field: 'auto_po_order_profit_info',
          width: 135,
          cellRenderer: ({ value }) => this.formatAmount(value)
        }
      ],
    }, {
      headerName: 'Feed',
      children: [
        {
          headerName: 'Status',
          field: 'feed_status',
          sortable: false,
          width: 100,
          cellRendererFramework: ({value}) => {
            if (value && value === 'processed') {
              return (
                <div>
                  <Tag color='#229954'>{upperCase(value)}</Tag>
                </div>
              );
            } else if (value && value === "errored") {
              return (
                <div>
                  <Tag color='#E74C3C'>{upperCase(value)}</Tag>
                </div>
              );
            } else if (value && value === 'processing') {
              return (
                <div>
                  <Tag color='#F4D03F'>{upperCase(value)}</Tag>
                </div>
              );
            } 
            return <p>N/A</p>;
          }
        }, {
          headerName: 'Error Message',
          field: 'error_message',
          sortable: false,
          width: 145,
          cellRendererFramework: ({ value }) => {
            if (!isEmpty(value)) {
              const shortErrorMessage = value.length > 27 ? `${value.substring(0, 27)}...` : value;
              return (
                <div>
                  <Popover placement="leftBottom" content={value}>
                    <Tag color='#E74C3C'>{shortErrorMessage}</Tag>
                  </Popover>
                </div>
              );
            }
            return <p>N/A</p>;
          }
        }
      ],
    }
  ];

  refreshGrid = () => {
    const { getSimplePurchaseOrders, getVendors, clearFilters } = this.props;
    clearFilters();
    getSimplePurchaseOrders();
    getVendors();
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getSimplePurchaseOrders } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getSimplePurchaseOrders();
  }

  onPageChange = (pageNumber) => {
    const { getSimplePurchaseOrders, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getSimplePurchaseOrders();
  }

  onSortChange = (params) => {
    const { setSortOptions, getSimplePurchaseOrders } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getSimplePurchaseOrders();
  }

  displayGridForSimplePO = () => {
    const { purchaseOrders, pagination, total_records, fetching } = this.props;
    return (
      <div style={{ marginTop: '60px', height: 'calc(100% - 10px - 80px - 40px)' }}>
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={purchaseOrders}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              onSelectionChanged={this.handleSelectionChange}
              defaultColDef={defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
            />
          </div>
        </Spin>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '36px' }}>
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

  render() {
    return (
      <div id='mainDivForSimplePurchaseOrder' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <div style={{ height: '100%', paddingLeft: '20px', paddingRight: '20px' }}>
          {this.renderGridContentForSimplePO()}
        </div>
      </div>
    );
  }
}

export default Grid;



