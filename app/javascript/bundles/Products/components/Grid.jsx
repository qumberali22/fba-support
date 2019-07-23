import PropTypes from 'prop-types';
import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Pagination, Modal, Icon, PageHeader, Input, Row, Col, Checkbox, Button, Table } from 'antd';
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

const formatValue = (data) => {
  let value = 'N/A';
  if (data || data === 0) {
    value = data;
  }
  return value;
}


const columnsForPO = [
  {
    title: 'Name',
    dataIndex: 'name'
  },
  {
    title: 'Age',
    dataIndex: 'age',
  },
  {
    title: 'Address',
    dataIndex: 'address',
  },
];
const columnsForAggregateData = [
  {
    dataIndex: 'Headers',
    title: 'Sales'
  },
  {
    title: 'Last 1 Day',
    dataIndex: 'day1'
  },
  {
    title: 'Last 7 Days',
    dataIndex: 'day7'
  },
  {
    title: 'Last 30 Days',
    dataIndex: 'day30'
  },
  {
    title: 'Last 60 Days',
    dataIndex: 'day60'
  },
  {
    title: 'Last 90 Days',
    dataIndex: 'day90'
  },
  {
    title: 'Last 360 Days',
    dataIndex: 'day360',
  }
];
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
    const { getProducts, getAggregateDataForProducts } = this.props;
    getProducts();
    getAggregateDataForProducts();
  }

  columnDefinitions = [
    {
      headerName: '',
      field: 'checkboxColumn',
      menuTabs: [],
      pinned: true,
      width: 40,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      sortable: false,
    },
    {
      headerName: 'Title',
      field: 'item_name',
      width: 300,
      pinned: 'left',
      cellRenderer: ({ data, value }) => {
        const { small_image } = data;
        return `<img style='margin-right:10px' width='30px' height='30px' src='${small_image ? small_image : '/assets/no-image.png'}' />${value}`;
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
      width: 135,
      filter: false
    }, {
      headerName: 'FNSKU',
      field: 'fnsku',
      width: 120,
      filter: false,
    }, {
      headerName: 'Condition',
      field: 'item_condition',
      width: 50,
      suppressMenu: true,
      headerTooltip: "Condition",
      filter: true,
      sortable: false,
      filterParams: {
        values: Object.values(CONDITION_TYPE).map(({ value }) => value),
        cellRenderer: ({ value }) => {
          const condition = Object.values(CONDITION_TYPE)
            .find(conditionType => conditionType.value === Number(value));
          return !!condition && condition.label;
        },
        cellHeight: 22,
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
      field: 'status',
      width: 70,
      suppressMenu: true,
      headerTooltip: "Status",
      filter: true,
      filterParams: {
        values: ['Active', 'Inactive'],
        cellHeight: 22,
        newRowsAction: 'keep'
      },
      cellRenderer: ({ value }) => {
        return (value || 'N/A');
      }
    }, {
      headerName: 'Fulfillment By',
      field: 'fulfillment_channel',
      width: 60,
      suppressMenu: true,
      headerTooltip: "Fulfillment By",
      filter: false,
      cellRenderer: ({ value }) => {
        if (value) {
          return ((value === 'AMAZON_NA') ? 'FBA' : 'FBM');
        }

        return 'N/A';
      }
    }, {
      headerName: 'Sales Rank',
      field: 'sales_rank',
      width: 90,
      suppressMenu: true,
      headerTooltip: "Sales Rank",
      filter: false,
    }, {
      headerName: 'Price',
      children: [
        {
          headerName: 'Cost',
          field: 'cost',
          width: 85,
          suppressMenu: true,
          headerTooltip: "Cost",
          cellRenderer: (params) => formatAmount(params.value),
        },
        {
          headerName: 'List',
          field: 'price',
          width: 85,
          suppressMenu: true,
          headerTooltip: "List",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: 'BuyBox',
          field: 'buy_box_price',
          width: 85,
          suppressMenu: true,
          headerTooltip: "BuyBox",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: 'Lowest FBA',
          field: 'lowest_fba_offer',
          width: 85,
          suppressMenu: true,
          headerTooltip: "Lowest FBA",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: 'Lowest FBM',
          field: 'lowest_fbm_offer',
          width: 85,
          suppressMenu: true,
          headerTooltip: "Lowest FBM",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: 'Minimum',
          field: 'min_price',
          width: 85,
          suppressMenu: true,
          headerTooltip: "Minimum",
          sortable: false,
          cellRenderer: (params) => {
            let value = null;
            if (params.value) {
              value = params.value.split('$')[1];
            }

            return formatAmount(value);
          }
        }, {
          headerName: 'Maximum',
          field: 'max_price',
          width: 85,
          suppressMenu: true,
          headerTooltip: "Maximum",
          sortable: false,
          cellRenderer: (params) => {
            let value = null;
            if (params.value) {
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
          suppressMenu: true,
          headerTooltip: "Inbound",
          width: 50,
        }, {
          headerName: 'Reserved',
          field: 'reserved_quantity',
          suppressMenu: true,
          headerTooltip: "Reserved",
          width: 50,
        }, {
          headerName: 'Sellable',
          field: 'item_quantity',
          suppressMenu: true,
          headerTooltip: "Sellable",
          width: 50,
        }, {
          headerName: 'Unsellable',
          field: 'unsellable_quantity',
          suppressMenu: true,
          headerTooltip: "Unsellable",
          width: 60,
        }
      ]
    }, {
      headerName: 'Expected Fees',
      children: [
        {
          headerName: 'FBA',
          field: 'expected_fullfillment_fee',
          width: 65,
          suppressMenu: true,
          headerTooltip: "FBA",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: 'Order Handling',
          field: 'expected_order_handling_fee',
          width: 65,
          suppressMenu: true,
          headerTooltip: "Order Handling",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: 'Pick Pack',
          field: 'expected_pick_pack_fee',
          width: 65,
          suppressMenu: true,
          headerTooltip: "Pick Pack",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: 'Referral',
          field: 'expected_referral_fee',
          width: 65,
          suppressMenu: true,
          headerTooltip: "Referral",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: 'Weight Handling',
          field: 'expected_weight_handling_fee',
          width: 65,
          suppressMenu: true,
          headerTooltip: "Weight Handling",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: 'Total',
          field: 'total_fba_fee',
          width: 65,
          suppressMenu: true,
          headerTooltip: "Total",
          cellRenderer: (params) => formatAmount(params.value),
        }
      ]
    }, {
      headerName: 'Inventory Age',
      children: [
        {
          headerName: '0-90', width: 45, suppressMenu: true, headerTooltip: "0-90", field: 'age_0_90'
        },
        { headerName: '91-180', width: 45, suppressMenu: true, headerTooltip: "91-180", field: 'age_91_180' },
        { headerName: '181-270', width: 45, suppressMenu: true, headerTooltip: "181-270", field: 'age_181_270' },
        { headerName: '271-365', width: 45, suppressMenu: true, headerTooltip: "271-365", field: 'age_271_360' },
        { headerName: '365+', width: 45, suppressMenu: true, headerTooltip: "365+", field: 'age_365_plus' },
      ]
    }, {
      headerName: 'Amazon Selling',
      field: 'amazon_selling',
      width: 45,
      suppressMenu: true,
      headerTooltip: "Amazon Selling",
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
          suppressMenu: true,
          headerTooltip: "1 Day",
        }, {
          headerName: '7 Days',
          field: 'last7daysales',
          width: 90,
          suppressMenu: true,
          headerTooltip: "7 Days",
        }, {
          headerName: '30 Days',
          field: 'last30daysales',
          width: 90,
          suppressMenu: true,
          headerTooltip: "30 Days",
        }, {
          headerName: '90 Days',
          field: 'last90daysales',
          width: 90,
          suppressMenu: true,
          headerTooltip: "90 Days",
        }, {
          headerName: '360 Days',
          field: 'last360daysales',
          width: 90,
          suppressMenu: true,
          headerTooltip: "360 Days",
        }
      ]
    }, {
      headerName: 'Date',
      children: [{
        headerName: 'Instock',
        field: 'instock_date',
        width: 135,
        suppressMenu: true,
        headerTooltip: "Instock",
        cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
      }, {
        headerName: 'Outstock',
        field: 'outstock_date',
        width: 135,
        suppressMenu: true,
        headerTooltip: "Outstock",
        cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
      }, {
        headerName: 'Open',
        field: 'open_date',
        width: 135,
        suppressMenu: true,
        headerTooltip: "Open",
        cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
      }, {
        headerName: 'Created',
        field: 'created_at',
        width: 135,
        suppressMenu: true,
        headerTooltip: "OutsCreatedtock",
        cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
      }, {
        headerName: 'Updated',
        field: 'updated_at',
        width: 135,
        suppressMenu: true,
        headerTooltip: "Updated",
        cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
      }]
    }, {
      headerName: 'Restock',
      children: [{
        headerName: 'Sale Days',
        field: 'days_of_sale',
        width: 50,
        suppressMenu: true,
        headerTooltip: "Sale Days",
        filter: true,
        filterParams: {
          values: [1, 7, 30, 60, 90, 360],
          cellHeight: 22,
          newRowsAction: 'keep',
          suppressSorting: true,
        },
      }, {
        headerName: 'Sale Velocity',
        field: 'sales_velocity_for',
        width: 60,
        suppressMenu: true,
        headerTooltip: "Sale Velocity",
        filter: false,
      }, {
        headerName: 'SDR',
        field: 'stock_days_remaining',
        width: 60,
        suppressMenu: true,
        headerTooltip: "SDR",
        filter: false,
      }, {
        headerName: 'Reorder',
        field: 'reorder_quantity',
        width: 60,
        suppressMenu: true,
        headerTooltip: "Reorder",
        filter: false,
      }, {
        headerName: 'Excess Units',
        field: 'excess_units',
        width: 60,
        suppressMenu: true,
        headerTooltip: "Excess Units",
        filter: false,
      }]
    }, {
      headerName: 'Break Even',
      field: 'break_even',
      pinned: false,
      width: 80,
      suppressMenu: true,
      headerTooltip: "Break Even",
      filter: false,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Profit',
      field: 'profit',
      width: 80,
      suppressMenu: true,
      headerTooltip: "Profit",
      filter: false,
      pinned: false,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Margin',
      field: 'margin',
      width: 80,
      suppressMenu: true,
      headerTooltip: "Margin",
      pinned: false,
      filter: false,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Net',
      field: 'net',
      pinned: false,
      width: 80,
      suppressMenu: true,
      headerTooltip: "Net",
      filter: false,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Estimated Profit For Next',
      pinned: 'right',
      children: [
        {
          headerName: '7 Days',
          field: 'estimated_profit_for_7_days',
          width: 90,
          suppressMenu: true,
          headerTooltip: "7 Days",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: '10 Days',
          field: 'estimated_profit_for_10_days',
          width: 90,
          suppressMenu: true,
          headerTooltip: "10 Days",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: '30 Days',
          field: 'estimated_profit_for_30_days',
          width: 90,
          suppressMenu: true,
          headerTooltip: "30 Days",
          cellRenderer: (params) => formatAmount(params.value),
        }
      ]
    }, {
      headerName: 'Actions',
      field: 'actions',
      width: 150,
      hide: true,
      pinned: 'right',
      cellRendererFramework: ({ data }) => {
        const { getDataForOrderPlacement } = this.props;
        const { asin } = data;
        return (
          <div>
            <Button
              size='small'
              onClick={() => {
                this.setState({ isModalVisible: true });
                getDataForOrderPlacement(asin);
              }}>

              <Icon type="shopping" />
              Send to PO
          </Button>
          </div>
        );
      }
    }];


  state = {
    selectedVendor: {},
    isModalVisible: false,
    isInventoryRendered: false,
    isReStockRendered: false,
    isSalesRendered: false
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
    if (sort.length > 0) {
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
      let { values } = filters[key];
      if (values.length !== 0) {
        if (key === 'days_of_sale') {
          values = values.map((filterValue) => Number(filterValue))
        }
        return {
          field: key,
          operator: 'in',
          value: values
        }
      }
    });
    filters = filters.filter((filter) => {
      return filter && filter.value;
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

  rowSelection = {
    type: 'radio',
    onChange: (selectedRowKeys, selectedRows) => {
      this.setState({ selectedVendor: selectedRows[0] });
      console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
    },
    getCheckboxProps: record => ({
      disabled: record.name === 'Disabled User', // Column configuration not to be checked
      name: record.name,
    }),
  };


  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
    this.completeColumnsList = this.columnApi.getColumnState();
    this.renderGridForInventory();
  }

  renderGridForRestocks = () => {
    this.setState({ isInventoryRendered: false, isSalesRendered: false, isReStockRendered: true });
    const columnsListForRestocks = this.completeColumnsList.filter(columns => columns.colId === 'checkboxColumn' || columns.colId === 'estimated_profit_for_7_days' || columns.colId === 'estimated_profit_for_10_days' || columns.colId === 'estimated_profit_for_30_days' || columns.colId === 'inbound_quantity' || columns.colId === 'reserved_quantity' || columns.colId === 'item_quantity' || columns.colId === 'unsellable_quantity' || columns.colId === 'asin' || columns.colId === 'fnsku' || columns.colId === 'sku' || columns.colId === 'item_name' || columns.colId === 'sales_velocity_for' || columns.colId === 'stock_days_remaining' || columns.colId === 'excess_units' || columns.colId === 'reorder_quantity' || columns.colId === 'days_of_sale')
    this.columnApi.setColumnState(columnsListForRestocks);
    this.columnApi.setColumnsPinned(['estimated_profit_for_7_days', 'estimated_profit_for_10_days', 'estimated_profit_for_30_days'], 'right');
  }

  renderGridForSales = () => {
    this.setState({ isInventoryRendered: false, isSalesRendered: true, isReStockRendered: false });
    const columnsListForRestocks = this.completeColumnsList.filter(columns => columns.colId === 'checkboxColumn' || columns.colId === 'break_even' || columns.colId === 'profit' || columns.colId === 'margin' || columns.colId === 'net' || columns.colId === 'estimated_profit_for_7_days' || columns.colId === 'estimated_profit_for_10_days' || columns.colId === 'estimated_profit_for_30_days' || columns.colId === 'max_price' || columns.colId === 'min_price' || columns.colId === 'lowest_fbm_offer' || columns.colId === 'lowest_fba_offer' || columns.colId === 'buy_box_price' || columns.colId === 'price' || columns.colId === 'cost' || columns.colId === 'fnsku' || columns.colId === 'sku' || columns.colId === 'item_name' || columns.colId === 'last1daysales' || columns.colId === 'last7daysales' || columns.colId === 'last30daysales' || columns.colId === 'last90daysales' || columns.colId === 'sales_rank' || columns.colId === 'last360daysales')
    this.columnApi.setColumnState(columnsListForRestocks);
  }

  renderGridForInventory = () => {
    this.setState({ isInventoryRendered: true, isSalesRendered: false, isReStockRendered: false });
    const columnsListForRestocks = this.completeColumnsList.filter(columns => columns.colId === 'checkboxColumn' || columns.colId === 'actions' || columns.colId === 'amazon_selling' || columns.colId === 'total_fba_fee' || columns.colId === 'expected_weight_handling_fee' || columns.colId === 'expected_referral_fee' || columns.colId === 'expected_pick_pack_fee' || columns.colId === 'expected_order_handling_fee' || columns.colId === 'expected_fullfillment_fee' || columns.colId === 'fulfillment_channel' || columns.colId === 'item_condition' || columns.colId === 'status' || columns.colId === 'updated_at' || columns.colId === 'created_at' || columns.colId === 'open_date' || columns.colId === 'outstock_date' || columns.colId === 'instock_date' || columns.colId === 'unsellable_quantity' || columns.colId === 'break_even' || columns.colId === 'item_quantity' || columns.colId === 'reserved_quantity' || columns.colId === 'inbound_quantity' || columns.colId === 'profit' || columns.colId === 'margin' || columns.colId === 'net' || columns.colId === 'asin' || columns.colId === 'fnsku' || columns.colId === 'sku' || columns.colId === 'item_name' || columns.colId === 'age_365_plus' || columns.colId === 'age_271_360' || columns.colId === 'age_181_270' || columns.colId === 'age_91_180' || columns.colId === 'age_0_90')
    this.columnApi.setColumnState(columnsListForRestocks);
  }

  handleSelectionChange = (params) => {
    const result = params.api.getSelectedNodes().map(({ data }) => ({
      id: data.id,
      reorder_quantity: data.reorder_quantity
    }));
  }

  closeModal = () => {
    this.setState({
      isModalVisible: false,
      selectedVendor: {}
    });
    const { clearPOData } = this.props;
    clearPOData();
  }

  placeOrder = e => {
    console.log('ORDER HAS BEEN PLACED');
    const { selectedVendor } = this.state;
    const { placeOrder } = this.props;
    placeOrder(selectedVendor);
    this.setState({
      isModalVisible: false,
      selectedVendor: {}
    });
  };

  render() {
    const { poData, fetchingDataForPO, items, fetching, fetchingAggregateData, pagination, total, net_total, margin, aggregateData } = this.props;
    const { income_data, sales_data } = aggregateData;
    const { isInventoryRendered, isReStockRendered, isSalesRendered, isModalVisible, selectedVendor } = this.state;
    let headerTitle = '';
    if (isInventoryRendered) {
      headerTitle = 'Inventory';
    } else if (isReStockRendered) {
      headerTitle = 'ReStock';
    } else {
      headerTitle = 'Sales';
    }

    const data = [
      {
        key: '1',
        Headers: <h5>Units</h5>,
        day1: formatValue(sales_data && sales_data.last1daysales),
        day7: formatValue(sales_data && sales_data.last7daysales),
        day30: formatValue(sales_data && sales_data.last30daysales),
        day60: formatValue(sales_data && sales_data.last60daysales),
        day90: formatValue(sales_data && sales_data.last90daysales),
        day360: formatValue(sales_data && sales_data.last360daysales)
      },
      {
        key: '2',
        Headers: <h5>Amount</h5>,
        day1: formatAmount(income_data && income_data.last1dayincome),
        day7: formatAmount(income_data && income_data.last7dayincome),
        day30: formatAmount(income_data && income_data.last30dayincome),
        day60: formatAmount(income_data && income_data.last60dayincome),
        day90: formatAmount(income_data && income_data.last90dayincome),
        day360: formatAmount(income_data && income_data.last360dayincome)
      },
    ];
    const dataForPO = (poData && poData.items) ? poData.items.map((item, index) => {
      return {
        key: index,
        name: items && item.sku,
        age: items && item.price,
        address: items && item.fnsku,
      }
    }) : []
    return (
      <div style={{ height: '560px', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          title={headerTitle}
          extra={[
            <Button key="1" onClick={this.renderGridForRestocks} style={{ marginRight: 10 }} type={isReStockRendered ? "primary" : "default"}>Restock</Button>,
            <Button key="2" onClick={this.renderGridForSales} style={{ marginRight: 10 }} type={isSalesRendered ? "primary" : "default"}>Sales</Button>,
            <Button key="3" onClick={this.renderGridForInventory} style={{ marginRight: 10 }} type={isInventoryRendered ? "primary" : "default"}>Inventory</Button>,
            <Input key="4" onChange={this.onKeywordFilterChange} placeholder="Search by Title/ASIN/SKU/FNSKU" style={{ width: 310 }} />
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
              columnDefs={this.columnDefinitions}
              rowData={items}
              rowHeight={30}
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
          <div style={{ marginTop: '5px', marginBottom: '5px', height: '32px' }}>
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
        </Spin>
        <Spin tip="Loading..." spinning={fetchingAggregateData} style={{ height: '100%' }}>
          <div style={{ height: '116px', backgroundColor: '#FAFAFA', borderTop: '1px', solid: '#DDDDDD', boxShadow: '0px 2px 3px rgba(0, 0, 0, 0.08) inset' }}>
            <Table bordered={true} pagination={false} columns={columnsForAggregateData} dataSource={data} size="small" />
          </div>
        </Spin>

        <Modal
          title="Order placement"
          visible={isModalVisible}
          okText='Place order'
          cancelText='Close'
          okButtonProps={Object.keys(selectedVendor).length === 0 ? { disabled: true } : { disabled: false }}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          onOk={this.placeOrder}
          onCancel={this.closeModal}>
          <Spin tip="Loading..." spinning={fetchingDataForPO} style={{ height: '100%' }}>
            <div>
              <Table rowSelection={this.rowSelection} pagination={false} columns={columnsForPO} dataSource={dataForPO} size="small" />
            </div>
          </Spin>
        </Modal>
      </div>
    );
  }
}

export default Grid;

