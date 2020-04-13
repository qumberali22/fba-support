import PropTypes from 'prop-types';
import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, notification, Tag, Switch, Pagination, Icon, PageHeader, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { downloadPurchaseOrderPDF } from '../../actions/utils/generatePDF';
import pendingPoStatus from '../../constants/poStatuses';

const { Option } = Select;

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
    const { getPendingPoDetails } = this.props;
    const queryString = location.pathname;
    const formattedQueryString = queryString.split('/');
    const poId = Number(formattedQueryString[3]);
    getPendingPoDetails(poId);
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
  pendingPoUpdate = (params) => {
    const { updatePendingPo } = this.props;
    let { newValue, oldValue , colDef, node } = params;
    let { field } = colDef;
    const { id } = params.data;

    const pending_po_index = {
    }
    pending_po_index[field] = newValue;
    let isValueChanged = false;
        newValue = parseInt(newValue, 10);
        oldValue = parseInt(oldValue, 10);
        if (newValue >= 0 && newValue !== oldValue) {
          params.data[field]= newValue;
          isValueChanged = true;
          updatePendingPo({
            id,
            updateObj: pending_po_index
          }).then(({ payload }) => {
            if (payload) {
              node.data = payload.pending_po;
              this.gridApi.redrawRows({
                rowNodes: [node]
              });
            }
          });
    }
    return isValueChanged;
  }

  columnDefinitions = [
    {
      headerName: 'ID',
      field: 'id',
      width: 100,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Name',
      field: 'vendortitle',
      width: 300,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKU',
      field: 'sku',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'VendorSKU',
      field: 'vendor_sku',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'UPC',
      field: 'upc',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Quantity',
      children: [{
        headerName: 'Order',
        field: 'order_quantity',
        width: 100,
        editable: true,
        cellRendererFramework: (params) => {
          let { value } = params;
  
          return (
            <div>
              {value ? value : 0}
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        },
        valueSetter: this.pendingPoUpdate
      }, {
        headerName: 'Recieved',
        field: 'received_quantity',
        width: 100,
        editable: true,
        cellRendererFramework: (params) => {
          let { value } = params;
  
          return (
            <div>
              {value ? value : 0}
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        },
        valueSetter: this.pendingPoUpdate
      }, {
        headerName: 'Confirmed',
        field: 'confirmed_qty',
        width: 100,
        editable: true,
        cellRendererFramework: (params) => {
          let { value } = params;
  
          return (
            <div>
              {value ? value : 0}
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        },
        valueSetter: this.pendingPoUpdate
      },{
        headerName: "Paid",
        field: "paid_qty",
        width: 100,
        editable: true,
        filter: false,
        cellRendererFramework: (params) => {
          let { value } = params;
  
          return (
            <div>
              {value ? value : 'N/A'}
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        },
        valueSetter: this.pendingPoUpdate
      },
      {
        headerName: 'Bundle',
        field: 'bundle_quantity',
        width: 100,
        cellRenderer: ({ value }) => this.formatAmount(value)
      }
    ]
    }, 
    {
      headerName: 'Cost',
      children: [
        {
          headerName: 'Order',
          field: 'order_cost',
          width: 100,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },{
          headerName: 'Confirmed',
          field: 'confirmed_cost',
          width: 100,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },{
          headerName: 'Unit',
          field: 'cost',
          width: 100,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'Bundle',
          field: 'bundle_cost',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        }
      ]
    },
    {
      headerName: 'Status',
      field: 'status',
      width: 158,
      cellRenderer: ({ value }) => {
        if (value) {
          return 'Active';
        }
        return 'Inactive';
      }
    },
    {
      headerName: 'Date',
      field: 'created_at',
      width: 158,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },
    {
      headerName: 'BBP',
      field: 'buy_box_price',
      width: 158,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'SalesRank',
      field: 'sales_rank',
      width: 158,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Profit',
      field: 'profit',
      width: 158,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Margin',
      field: 'margin',
      width: 158,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'FBAfee',
      field: 'fba_fee',
      width: 158,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'ComPCT',
      field: 'commission_pct',
      width: 158,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'ComFee',
      field: 'commissiion_fee',
      width: 158,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'OFFER',
      field: 'total_offers',
      width: 158,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'FBA',
      field: 'fba_offers',
      width: 158,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'FBM',
      field: 'fbm_offers',
      width: 158,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'ITEMId',
      field: 'item_id',
      width: 158,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getPendingPoDetails } = this.props;
    const { pending_PoIndex } = this.props;
    const { id } = pending_PoIndex;
    setPageNumber(1);
    setPageSize(pageSize);
    getPendingPoDetails(id);
  }

  onPageChange = (pageNumber) => {
    const { getPendingPoDetails, setPageNumber } = this.props;
    const { pending_PoIndex } = this.props;
    const { id } = pending_PoIndex;
    setPageNumber(pageNumber);
    getPendingPoDetails(id);
  }

  onSortChange = (params) => {
    const { setSortOptions, getPendingPoIndices } = this.props;
    const { pending_PoIndex } = this.props;
    const { id } = pending_PoIndex;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getPendingPoDetails(id);
  }

  refreshGrid = () => {
    const { getPendingPoDetails } = this.props;
    const { pending_PoIndex } = this.props;
    const { id } = pending_PoIndex;
    getPendingPoDetails(id);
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

  onKeywordFilterChange = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getPendingPoDetails } = this.props;
    const { pending_PoIndex } = this.props;
    const { id } = pending_PoIndex;
    const keyword = event.target.value;
    setKeywordFilter(keyword);
    setPageNumber(1);
    getPendingPoDetails(id);
  }, 500)

  render() {
    const { pagination, total_records, pendingPos, fetching } = this.props;
    
    return (
      <div id='mainDivForPendingPos' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Pending POs'
          extra={[
            <Input key='3' onChange={(e) => { e.persist(); this.onKeywordFilterChange(e); }} placeholder='Search by ASIN, SKU and Product Name' style={{ width: 260 }} />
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
              rowData={pendingPos}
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
