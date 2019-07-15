import PropTypes from 'prop-types';
import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Pagination, PageHeader, Input, Row, Col, Statistic, Button } from 'antd';
import ReactOnRails from 'react-on-rails';
import axios from 'axios';
import { AgGridReact } from 'ag-grid-react';

import { CONDITION_TYPE } from '../constants/products'

const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }

  return value;
}

const columnDefinitions = [{
  headerName: 'Title',
  field: 'item_name',
  width: 300,
  cellRenderer: ({ data, value }) => {
    const { image_url } = data;
    return `<img style='margin-right:10px' width='30px' height='30px' src='${image_url ? `https://images-na.ssl-images-amazon.com/images/I/${image_url}` : '/images/no-image.png'}' />${value}`;
  }
}, {
  headerName: 'ASIN',
  field: 'asin',
  width: 120,
  filter: false,
  cellRenderer: ({ value }) => `<a target="_blank" href='https://www.amazon.com/gp/product/${value}'>${value}</a>`
}, {
  headerName: 'Seller SKU',
  field: 'sku',
  width: 125,
  filter: false
}, {
  headerName: 'FNSKU',
  field: 'fnsku',
  width: 100,
  filter: false,
}, {
  headerName: 'Condition',
  field: 'item_condition',
  width: 100,
  filter: true,
  sortable: false,
  filterParams: {
      values: Object.values(CONDITION_TYPE).map(({ value }) => value),
      cellRenderer: ({ value }) => {
        const condition = Object.values(CONDITION_TYPE)
          .find(conditionType => conditionType.value === Number(value));
        return !!condition && condition.label;
      },
      cellHeight: 20,
      newRowsAction: 'keep'
  },
  cellRenderer: ({ value }) => {
    if (value) {
      const condition = Object.values(CONDITION_TYPE)
        .find(conditionType => conditionType.value === Number(value));
      return !!condition && condition.label;
    }

    return 'N/A';
  }
}, {
  headerName: 'Status',
  field: 'sku_status',
  width: 100,
  filter: true,
  filterParams: {
    values: ['Active', 'Inactive'],
    cellHeight: 20,
    newRowsAction: 'keep'
  },
  cellRenderer: ({ value }) => {
    return (value || 'N/A');
  }
}, {
  headerName: 'Fulfillment By',
  field: 'fulfillment_channel',
  width: 120,
  filter: false,
  cellRenderer: ({ value }) => {
    if (value) {
      return  ((value === 'AMAZON_NA') ? 'FBA' : 'FBM');
    }

    return 'N/A';
  }
}, {
  headerName: 'Sales Rank',
  field: 'sales_rank',
  width: 110,
  filter: false,
}, {
  headerName: 'Price',
  children: [
    {
      headerName: 'Cost',
      field: 'cost',
      width: 90,
      cellRenderer: (params) => formatAmount(params.value),
    },
    {
      headerName: 'List',
      field: 'price',
      width: 90,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'BuyBox',
      field: 'buy_box_price',
      width: 90,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Lowest FBA',
      field: 'lowest_fba_offer',
      width: 115,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Lowest FBM',
      field: 'lowest_fbm_offer',
      width: 115,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Minimum',
      field: 'min_price',
      width: 100,
      sortable: false,
      cellRenderer: (params) => {
        let value = null;
        if (params.value)  {
          value = params.value.split('$')[1];
        }

        return formatAmount(value);
      }
    }, {
      headerName: 'Maximum',
      field: 'max_price',
      width: 100,
      sortable: false,
      cellRenderer: (params) => {
        let value = null;
        if (params.value)  {
          value = params.value.split('$')[1];
        }

        return formatAmount(value);
      }
    }
  ]
}, {
  headerName: 'Quantity',
  children: [
    {
      headerName: 'Inbound',
      field: 'inbound_quantity',
      width: 90,
    }, {
      headerName: 'Reserved',
      field: 'reserved_quantity',
      width: 100,
    }, {
      headerName: 'Sellable',
      field: 'item_quantity',
      width: 90,
    }, {
      headerName: 'Unsellable',
      field: 'unsellable_quantity',
      width: 110,
    }
  ]
}, {
  headerName: 'Expected Fees',
  children: [
    {
      headerName: 'FBA',
      field: 'expected_fullfillment_fee',
      width: 90,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Order Handling',
      field: 'expected_order_handling_fee',
      width: 120,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Pick Pack',
      field: 'expected_pick_pack_fee',
      width: 100,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Referral',
      field: 'expected_referral_fee',
      width: 90,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Weight Handling',
      field: 'expected_weight_handling_fee',
      width: 120,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Total',
      field: 'total_fba_fee',
      width: 120,
      cellRenderer: (params) => formatAmount(params.value),
    }
  ]
}, {
  headerName: 'Inventory Age',
  children: [
    { headerName: '0-90', field: 'age_0_90', width: 80 },
    { headerName: '91-180', field: 'age_91_180', width: 95 },
    { headerName: '181-270', field: 'age_181_270', width: 95 },
    { headerName: '271-365', field: 'age_271_360', width: 95 },
    { headerName: '365+', field: 'age_365_plus', width: 80 },
  ]
}, {
  headerName: 'Amazon Selling',
  field: 'amazon_selling',
  width: 130,
  filter: false,
  cellRenderer: (params) => {
    return ((params.value === true) ? 'Yes' : 'No');
  }
}, {
  headerName: 'Sale in Last',
  children: [
    {
      headerName: '1 Day',
      field: 'last1daysales',
      width: 90,
    }, {
      headerName: '7 Days',
      field: 'last7daysales',
      width: 90,
    }, {
      headerName: '30 Days',
      field: 'last30daysales',
      width: 90,
    }, {
      headerName: '90 Days',
      field: 'last90daysales',
      width: 90,
    }, {
      headerName: '360 Days',
      field: 'last360daysales',
      width: 100,
    }
  ]
}, {
  headerName: 'Date',
  children: [{
    headerName: 'Instock',
    field: 'instock_date',
    width: 115,
    cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
  }, {
    headerName: 'Outstock',
    field: 'outstock_date',
    width: 115,
    cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
  }, {
    headerName: 'Open',
    field: 'open_date',
    width: 115,
    cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
  }, {
    headerName: 'Created',
    field: 'created_at',
    width: 115,
    cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
  }, {
    headerName: 'Updated',
    field: 'updated_at',
    width: 115,
    cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
  }]
}, {
  headerName: 'Restock',
  children: [{
    headerName: 'Sale Days',
    field: 'days_of_sale',
    width: 100,
    filter: false,
  }, {
    headerName: 'Sale Velocity',
    field: 'sales_velocity_for',
    width: 120,
    filter: false,
  }, {
    headerName: 'SDR',
    field: 'stock_days_remaining',
    width: 100,
    filter: false,
  }, {
    headerName: 'Reorder',
    field: 'reorder_quantity',
    width: 100,
    filter: false,
  }, {
    headerName: 'Excess Units',
    field: 'excess_units',
    width: 115,
    filter: false,
  }]
}, {
  headerName: 'Break Even',
  field: 'break_even',
  pinned: 'right',
  width: 110,
  filter: false,
  cellRenderer: (params) => formatAmount(params.value),
}, {
  headerName: 'Profit',
  field: 'profit',
  width: 100,
  filter: false,
  pinned: 'right',
  cellRenderer: (params) => formatAmount(params.value),
}, {
  headerName: 'Margin',
  field: 'margin',
  width: 100,
  pinned: 'right',
  filter: false,
  cellRenderer: (params) => formatAmount(params.value),
}, {
  headerName: 'Net',
  field: 'net',
  pinned: 'right',
  width: 100,
  filter: false,
  cellRenderer: (params) => formatAmount(params.value),
}, {
  headerName: 'Estimated Profit For Next',
  children: [
    {
      headerName: '7 Days',
      field: 'estimated_profit_for_7_days',
      width: 100,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: '10 Days',
      field: 'estimated_profit_for_10_days',
      width: 100,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: '30 Days',
      field: 'estimated_profit_for_30_days',
      width: 100,
      cellRenderer: (params) => formatAmount(params.value),
    }
  ]
}];

const sideBar ={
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
    const { getProducts } = this.props;
    getProducts();
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getProducts } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getProducts();
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber, getProducts } = this.props;
    setPageNumber(pageNumber);
    getProducts();
  }

  onKeywordFilterChange = (event) => {
    const { setKeywordFilter, setPageNumber, getProducts } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getProducts();
  }

  onSortChange = (params) => {
    const { setSortOptions, getProducts } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0){
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getProducts();
  }

  onFilterChange = (params) => {
    const { setPageNumber, setGridFilters, getProducts } = this.props;
    let filters = params.api.getFilterModel();

    filters = Object.keys(filters).map((key) => {
      const { values } = filters[key];

      return {
        field: key,
        operator: 'in',
        value: values
      }
    });

    setGridFilters(filters);
    setPageNumber(1);
    getProducts();
  }

  refreshGrid = () => {
    const { getProducts } = this.props;
    getProducts();
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: true
  }

  gridReady = (params) => {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  render () {
    const { items, fetching, pagination, total, net_total, margin, cogs } = this.props;

    return (
      <div style={{ height: '560px', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          title="Inventory"
          extra={[
            <Input key="1" onChange={this.onKeywordFilterChange} placeholder="Search by Title/ASIN/SKU/FNSKU" style={{ width: 310}}/>
          ]}
        />
        <Spin tip="Loading..." spinning={fetching} style={{ height: '100%' }}>
          <div className='ag-theme-balham' style={{ height: '431px', padding: '10px' }}>
            <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={columnDefinitions}
                rowData={items}
                rowHeight={30}
                getRowNodeId={({ _id }) => _id}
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
          <div style={{ marginTop: '5px', marginBottom: '5px', height: '32px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                    style={{ float: 'right' }}
                    current={pagination.pageNumber}
                    defaultPageSize={pagination.pageSize}
                    pageSizeOptions={['25','50', '100']}
                    showSizeChanger
                    onShowSizeChange={this.onPageSizeChange}
                    showQuickJumper
                    total={total}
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
          <div style={{ height: '50px', backgroundColor: '#FAFAFA', borderTop: '1px', solid: '#DDDDDD', boxShadow: '0px 2px 3px rgba(0, 0, 0, 0.08) inset' }}>
            <Row gutter={16}>
              <Col span={5}> </Col>
              <Col span={5}>
                <Statistic title="Cost Of Goods" value={formatAmount(cogs)} valueStyle={{ fontSize: '16px' }} />
              </Col>
              <Col span={5}>
                <Statistic title="Net Profit" value={formatAmount(net_total)} valueStyle={{ fontSize: '16px' }} />
              </Col>
              <Col span={5}>
                <Statistic title="Total Margin" value={formatAmount(margin)} valueStyle={{ fontSize: '16px' }} />
              </Col>
              <Col span={5}> </Col>
            </Row>
          </div>
        </Spin>
      </div>
    );
  }
}

export default Grid;
