import PropTypes from 'prop-types';
import React from 'react';
import { round, find } from 'lodash';
import moment from 'moment';
import { notification, Spin, Typography, Switch, Popconfirm, Pagination, Modal, Icon, PageHeader, InputNumber, Tag, Input, Row, Col, Select, Checkbox, Button, Table } from 'antd';
import ReactOnRails from 'react-on-rails';
import axios from 'axios';
import { AgGridReact } from 'ag-grid-react';
import customDropDownFilter from '../ag-grid/customDropdownFilter';
import { CONDITION_TYPE } from '../../constants/products';

const { Option } = Select;
const { Text } = Typography;

const Description = ({ term, children, span = 7 }) => (
  <Col span={span}>
    <div className="description">
      <div className="term">{term}:<b>{children}</b></div>
    </div>
  </Col>
);

const formatAmount = (amount) => {
  let value = 'N/A';
  if ((amount || amount === 0) && (amount !== 'N/A')) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const formatPercent = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `${value}%`;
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
    title: 'Vendor',
    dataIndex: 'vendor_name',
    width: 190
  },
  {
    title: 'Vendor Title',
    dataIndex: 'vendor_title',
    width: 250,
    render: (text, record) => (
      <div style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}>
        {text}
      </div>
    )
  },
  {
    title: 'Full name',
    dataIndex: 'full_name',
    width: 200
  },
  {
    title: 'Cost',
    dataIndex: 'cost',
    width: 90
  },
  {
    title: 'Bundle Cost',
    dataIndex: 'packcost',
    width: 100,
    sortable: false
  },
  {
    title: 'Bundle Quantity',
    dataIndex: 'packcount',
    width: 130
  },
  {
    title: 'Buy box profit',
    dataIndex: 'buy_box_profit',
    width: 150
  },
  {
    title: 'Sales price profit',
    dataIndex: 'sale_price_profit',
    width: 150
  },
  {
    title: 'Margin',
    dataIndex: 'margin',
    width: 100
  },
  {
    title: 'Break even',
    dataIndex: 'break_even',
    width: 100
  },
  {
    title: 'List Price',
    dataIndex: 'list_price',
    width: 100
  },
  {
    title: 'Max price',
    dataIndex: 'max_price',
    width: 100
  },
  {
    title: 'Min price',
    dataIndex: 'min_price',
    width: 100
  },
  {
    title: 'Net',
    dataIndex: 'net',
    width: 100
  },
  {
    title: 'Sales per month',
    dataIndex: 'salespermonth',
    width: 150
  },
  {
    title: 'SKU',
    dataIndex: 'sku',
    width: 150
  },
  {
    title: 'Vendor ID',
    dataIndex: 'vendor_id',
    className: 'hide'
  },
  {
    title: 'vendorasin_name',
    dataIndex: 'vendorasin_name',
    className: 'hide'
  },
  {
    title: 'small_image',
    dataIndex: 'small_image',
    className: 'hide'
  },
  {
    title: 'lowest_offer_price',
    dataIndex: 'lowest_offer_price',
    className: 'hide'
  },
  {
    title: 'lowest_fbm_offer',
    dataIndex: 'lowest_fbm_offer',
    className: 'hide'
  },
  {
    title: 'lowest_fba_offer',
    dataIndex: 'lowest_fba_offer',
    className: 'hide'
  },
  {
    title: 'fbafee',
    dataIndex: 'fbafee',
    className: 'hide'
  },
  {
    title: 'commissiionfee',
    dataIndex: 'commissiionfee',
    className: 'hide'
  },
  {
    title: 'buyboxprice',
    dataIndex: 'buyboxprice',
    className: 'hide'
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
    title: 'Last 15 Days',
    dataIndex: 'day15'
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
  },
  {
    title: 'Inbound',
    dataIndex: 'inbound',
  },
  {
    title: 'Sellable',
    dataIndex: 'sellable',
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
    const { getProducts, getAggregateDataForProducts, fetchVendorNames } = this.props;
    fetchVendorNames().then(() => {
      getAggregateDataForProducts().then(() => {
        getProducts();
      });
    });
  }
  isVendorAvailable = false;
  unshiftedItem = {};

  maxPriceSetter = (params) => {
    if (params.newValue !== params.oldValue) {
      if (!(isNaN(params.newValue)) && params.newValue > 0) {
        const { data } = params;
        const { updateProductInformation } = this.props;
        const { id, cost, min_price, pack_count } = data;
        updateProductInformation(id, { cost, min_price, max_price: params.newValue, pack_count });
        return true;
      } else {
        notification['warning']({
          message: 'Please enter a valid amount!',
          duration: 3,
          top: 65
        });
        return false;
      }
    }

    return false;
  }
  minPriceSetter = (params) => {
    if (params.newValue !== params.oldValue) {
      if (!(isNaN(params.newValue)) && params.newValue > 0) {
        const { data } = params;
        const { updateProductInformation } = this.props;
        const { id, cost, max_price, pack_count } = data;
        updateProductInformation(id, { cost, min_price: params.newValue, max_price, pack_count });
        return true;
      } else {
        notification['warning']({
          message: 'Please enter a valid amount!',
          duration: 3,
          top: 65
        });
        return false;
      }
    }

    return false;
  }
  costPriceSetter = (params) => {
    if (params.newValue !== params.oldValue) {
      if (!(isNaN(params.newValue)) && params.newValue > 0) {
        const { data } = params;
        const { updateProductInformation } = this.props;
        const { id, min_price, max_price, pack_count } = data;
        updateProductInformation(id, { cost: params.newValue, min_price, max_price, pack_count });
        return true;
      } else {
        notification['warning']({
          message: 'Please enter a valid amount!',
          duration: 3,
          top: 65
        });
        return false;
      }
    }

    return false;
  }

  packCountSetter = (params) => {
    if (params.newValue !== params.oldValue) {
      if (!(isNaN(params.newValue)) && params.newValue > 0) {
        const { data } = params;
        const { updateProductInformation } = this.props;
        const { id, min_price, max_price, cost } = data;
        updateProductInformation(id, { pack_count: params.newValue, min_price, max_price, cost });
        return true;
      } else {
        notification['warning']({
          message: 'Please enter a valid value!',
          duration: 3,
          top: 65
        });
        return false;
      }
    }

    return false;
  }
  sortingOrder = ['desc', 'asc', 'no sort'];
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
      headerName: 'Stranded',
      field: 'stranded',
      width: 120,
      cellRendererFramework: ({ value }) => {
        if (value === true) {
          return (
            <div><Tag color='#FF4848'>Yes</Tag></div>
          );
        } else if (value === false){
          return (
            <div><Tag color='#00FF00'>No</Tag></div>
          );
        }
        return <div>N/A</div>;
      }
    }, {
      headerName: 'Vendor Name',
      field: 'recent_vendor.name',
      width: 140,
      sortable: false,
      headerTooltip: "Vendor Name",
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }
    , {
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
          editable: true,
          suppressMenu: true,
          headerTooltip: "Unit Cost",
          valueSetter: this.costPriceSetter,
          cellRendererFramework: (params) => {
            let { value } = params;
            if (value) {
              value = formatAmount(value);
            }

            return (
              <div>
                {value}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            );
          }
        },
        {
          headerName: 'Bundle Quantity',
          field: 'pack_count',
          width: 100,
          suppressMenu: true,
          editable: true,
          headerTooltip: "Bundle Quantity",
          valueSetter: this.packCountSetter,
          cellRendererFramework: (params) => {
            let { value } = params;

            return (
              <div>
                {value}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            );
          },
        },
        {
          headerName: 'Bundle Cost',
          field: 'bundle_cost',
          width: 105,
          suppressMenu: true,
          headerTooltip: "Bundle Cost",
          sortable: false,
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
          editable: true,
          suppressMenu: true,
          headerTooltip: "Minimum",
          sortable: false,
          valueSetter: this.minPriceSetter,
          cellRendererFramework: (params) => {
            let { value } = params;
            if (value) {
              value = formatAmount(value);
            }

            return (
              <div>
                {value}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            );
          }
        }, {
          headerName: 'Maximum',
          field: 'max_price',
          width: 85,
          editable: true,
          suppressMenu: true,
          headerTooltip: "Maximum",
          sortable: false,
          valueSetter: this.maxPriceSetter,
          cellRendererFramework: (params) => {
            let { value } = params;
            if (value) {
              value = formatAmount(value);
            }

            return (
              <div>
                {value}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            );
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
          headerName: 'Fulfillable quantity',
          field: 'fulfillable_quantity',
          suppressMenu: true,
          headerTooltip: "Fulfillable quantity",
          width: 50,
          cellStyle: { 'background-color': 'yellow' }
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
      headerName: 'Date',
      children: [{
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
      children: [
        {
          headerName: 'Sale Days',
          field: 'days_of_sale',
          width: 50,
          suppressMenu: true,
          headerTooltip: "Sale Days",
          filter: customDropDownFilter,
          filterParams: {
            newRowsAction: 'keep',
            filterDef: {
              filterOptions: [
                {
                  name: 'sale_days_filter',
                  values: [
                    { key: '1', value: 1 },
                    { key: '7', value: 7 },
                    { key: '30', value: 30 },
                    { key: '60', value: 60 },
                    { key: '90', value: 90 },
                    { key: '360', value: 360 }
                  ]
                }
              ]
            }
          },
        },
        {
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
          cellStyle: { 'background-color': 'yellow' }
        }, {
          headerName: 'Excess Units',
          field: 'excess_units',
          width: 60,
          suppressMenu: true,
          headerTooltip: "Excess Units",
          filter: false,
        }]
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
          width: 100,
          suppressMenu: true,
          headerTooltip: "30 Days",
          cellStyle: { 'background-color': 'yellow' }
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
      headerName: 'Break Even',
      field: 'break_even',
      pinned: false,
      width: 80,
      suppressMenu: true,
      headerTooltip: "Break Even",
      filter: false,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Sales price profit',
      field: 'sale_price_profit',
      width: 80,
      suppressMenu: true,
      headerTooltip: "Sales price profit",
      filter: false,
      pinned: false,
      cellRenderer: (params) => formatAmount(params.value),
    }, {
      headerName: 'Buy box profit',
      field: 'buy_box_profit',
      width: 80,
      suppressMenu: true,
      headerTooltip: "Buy box profit",
      filter: false,
      pinned: false,
      cellRenderer: (params) => formatAmount(params.value)
    }, {
      headerName: 'Margin',
      field: 'margin',
      width: 80,
      suppressMenu: true,
      headerTooltip: "Margin",
      pinned: false,
      filter: false,
      cellRenderer: (params) => formatPercent(params.value),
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
          headerName: '30 Days',
          field: 'estimated_profit_for_30_days',
          width: 90,
          suppressMenu: true,
          headerTooltip: "30 Days",
          cellRenderer: (params) => formatAmount(params.value),
        }, {
          headerName: '60 Days',
          field: 'estimated_profit_for_60_days',
          width: 90,
          suppressMenu: true,
          headerTooltip: "60 Days",
          cellRenderer: (params) => formatAmount(params.value),
        }
      ]
    }, {
      headerName: 'Actions',
      field: 'actions',
      width: 150,
      sortable: false,
      pinned: 'right',
      sortable: false,
      cellRendererFramework: ({ data }) => {
        const { getDataForOrderPlacement } = this.props;
        const { id, reorder_quantity, vendor_id } = data;
        if (reorder_quantity > 0) {
          return (
            <div>
              <Button
                size='small'
                onClick={() => {
                  this.setState({ isModalVisible: true, reorder_quantity, selectedVendorId: vendor_id });
                  getDataForOrderPlacement(Number(id));
                }}>
                <Icon type="shopping" />
                Send to PO
          </Button>
            </div>
          );
        }
        return (
          <div></div>
        );
      }
  }];


  state = {
    selectedVendorId: -1,
    selectedRowKey: -1,
    reorder_quantity: -1,
    selectedVendor: {},
    isModalVisible: false,
    isInventoryRendered: false,
    isReStockRendered: false,
    isSalesRendered: false,
    isStrandedRendered: false,
    missingCostText: 'Show Missing Cost Only'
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

  onKeywordFilterChange = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getProducts, getAggregateDataForProducts } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getProducts();
    getAggregateDataForProducts();
  }, 500)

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

  saveReorderQuantity = (value) => {
    this.setState({ reorder_quantity: value });
  }

  onFilterChange = (params) => {
    const { setPageNumber, setGridFilters, getProducts, getAggregateDataForProducts, vendors } = this.props;
    let filters = params.api.getFilterModel();
    filters = Object.keys(filters).map((key) => {
      let { values } = filters[key];
      if (values.length !== 0) {
        if (key === 'days_of_sale') {
          values = Number(values.sale_days_filter);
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
    getAggregateDataForProducts();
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
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;

    const daysOfSaleFilter = this.gridApi.getFilterInstance('days_of_sale');
    daysOfSaleFilter.setModel(30);
    this.gridApi.filterManager.onFilterChanged();

    this.completeColumnsList = this.columnApi.getColumnState();
    this.renderGridForInventory();
  }

  renderGridForStranded = () => {
    this.setState({ isInventoryRendered: false, isSalesRendered: false, isReStockRendered: false, isStrandedRendered: true });
    const { setStrandedFilter, setPageNumber } = this.props;
    setStrandedFilter(true);
    setPageNumber(1);
    const columnsListForRestocks = this.completeColumnsList.filter(columns => columns.colId === 'actions' || columns.colId === 'inbound_quantity' || columns.colId === 'reserved_quantity' || columns.colId === 'fulfillable_quantity' || columns.colId === 'unsellable_quantity' || columns.colId === 'asin' || columns.colId === 'fnsku' || columns.colId === 'stranded' || columns.colId === 'sku' || columns.colId === 'item_name' || columns.colId === 'last30daysales')
    this.columnApi.setColumnState(columnsListForRestocks);
    this.gridApi.setSortModel([{
      colId: 'stranded',
      sort: 'desc'
    }]);
  }

  renderGridForRestocks = () => {
    this.setState({ isInventoryRendered: false, isSalesRendered: false, isStrandedRendered:false, isReStockRendered: true });
    const { setStrandedFilter } = this.props;
    setStrandedFilter(false);
    const columnsListForRestocks = this.completeColumnsList.filter(columns => columns.colId === 'actions' || columns.colId === 'estimated_profit_for_7_days' || columns.colId === 'estimated_profit_for_30_days' || columns.colId === 'estimated_profit_for_60_days' || columns.colId === 'inbound_quantity' || columns.colId === 'reserved_quantity' || columns.colId === 'fulfillable_quantity' || columns.colId === 'unsellable_quantity' || columns.colId === 'asin' || columns.colId === 'fnsku' || columns.colId === 'sku' || columns.colId === 'item_name' || columns.colId === 'sales_velocity_for' || columns.colId === 'stock_days_remaining' || columns.colId === 'excess_units' || columns.colId === 'reorder_quantity' || columns.colId === 'days_of_sale' || columns.colId === 'last30daysales')
    this.columnApi.setColumnState(columnsListForRestocks);
    this.columnApi.setColumnsPinned(['estimated_profit_for_7_days', 'estimated_profit_for_30_days', 'estimated_profit_for_60_days'], 'right');
    this.gridApi.setSortModel([{
      colId: 'reorder_quantity',
      sort: 'desc'
    }]);
  }

  renderGridForSales = () => {
    this.gridApi.setSortModel([{}]);
    this.setState({ isInventoryRendered: false, isSalesRendered: true, isStrandedRendered:false, isReStockRendered: false });
    const { setStrandedFilter } = this.props;
    setStrandedFilter(false);
    const columnsListForSales = this.completeColumnsList.filter(columns => columns.colId === 'break_even' || columns.colId === 'sale_price_profit' || columns.colId === 'buy_box_profit' || columns.colId === 'margin' || columns.colId === 'net' || columns.colId === 'estimated_profit_for_7_days' || columns.colId === 'estimated_profit_for_30_days' || columns.colId === 'estimated_profit_for_60_days' || columns.colId === 'max_price' || columns.colId === 'min_price' || columns.colId === 'lowest_fbm_offer' || columns.colId === 'lowest_fba_offer' || columns.colId === 'buy_box_price' || columns.colId === 'price' || columns.colId === 'cost' || columns.colId === 'fnsku' || columns.colId === 'sku' || columns.colId === 'item_name' || columns.colId === 'last1daysales' || columns.colId === 'last7daysales' || columns.colId === 'last30daysales' || columns.colId === 'last90daysales' || columns.colId === 'sales_rank' || columns.colId === 'last360daysales' || columns.colId === 'bundle_cost' || columns.colId === 'pack_count')
    this.columnApi.setColumnState(columnsListForSales);
  }

  renderGridForInventory = () => {
    this.gridApi.setSortModel([{}]);
    this.setState({ isInventoryRendered: true, isSalesRendered: false, isStrandedRendered: false, isReStockRendered: false });
    const { setStrandedFilter } = this.props;
    setStrandedFilter(false);
    const columnsListForInventory = this.completeColumnsList.filter(columns => columns.colId === 'recent_vendor.name' || columns.colId === 'amazon_selling' || columns.colId === 'total_fba_fee' || columns.colId === 'expected_weight_handling_fee' || columns.colId === 'expected_referral_fee' || columns.colId === 'expected_pick_pack_fee' || columns.colId === 'expected_order_handling_fee' || columns.colId === 'expected_fullfillment_fee' || columns.colId === 'fulfillment_channel' || columns.colId === 'item_condition' || columns.colId === 'status' || columns.colId === 'updated_at' || columns.colId === 'created_at' || columns.colId === 'open_date' || columns.colId === 'unsellable_quantity' || columns.colId === 'break_even' || columns.colId === 'fulfillable_quantity' || columns.colId === 'reserved_quantity' || columns.colId === 'inbound_quantity' || columns.colId === 'buy_box_profit' || columns.colId === 'sale_price_profit' || columns.colId === 'margin' || columns.colId === 'net' || columns.colId === 'asin' || columns.colId === 'fnsku' || columns.colId === 'sku' || columns.colId === 'item_name' || columns.colId === 'age_365_plus' || columns.colId === 'age_271_360' || columns.colId === 'age_181_270' || columns.colId === 'age_91_180' || columns.colId === 'age_0_90')
    this.columnApi.setColumnState(columnsListForInventory);
  }

  handleSelectionChange = (params) => {
    const result = params.api.getSelectedNodes().map(({ data }) => ({
      id: data.id,
      reorder_quantity: data.reorder_quantity
    }));
  }

  closeModal = () => {
    this.setState({
      selectedVendorId: -1,
      isModalVisible: false,
      selectedVendor: {},
      reorder_quantity: -1,
      selectedRowKey: -1
    });
    this.isVendorAvailable = false;
    this.unshiftedItem = {};
    const { clearPOData } = this.props;
    clearPOData();
  }

  selectVendorFilter = (vendorIds) => {
    const { setVendorNameFilter, setPageNumber, getProducts, getAggregateDataForProducts } = this.props;
    vendorIds = vendorIds.map((vendorId) => Number(vendorId));

    setVendorNameFilter(vendorIds);
    setPageNumber(1);
    getProducts();
    getAggregateDataForProducts();
  }

  performSync = () => {
    const { syncInventory } = this.props;
    syncInventory().then((result) => {
      const { status } = result;
      if (status === 200){
        notification.success({
          message: 'Started synching the inventory',
          description: 'It may take 20 minutes to update',
          duration: 11,
          top: 65
        });
      } else {
        notification.error({
          message: 'Inventory Sync',
          description: 'Error in inventory synching',
          top: 65
        });
      }
    })
  }

  placeOrder = e => {
    const { reorder_quantity, selectedVendor, selectedVendorId } = this.state;

    const { placeOrder, clearPOData, vendor_items, getProducts } = this.props;
    const vendorItemForOrder = (Object.keys(selectedVendor).length !== 0) ? vendor_items.find((item) => (item.vendor_id === selectedVendor.vendor_id))
      : vendor_items.find((item) => (item.vendor_id === selectedVendorId));
    if (vendorItemForOrder){
      const { id } = vendorItemForOrder;
      placeOrder({ id, reorder_quantity });
      clearPOData();
      getProducts();
      this.setState({
        isModalVisible: false,
        selectedVendor: {},
        selectedVendorId: -1,
        reorder_quantity: -1,
        selectedRowKey: -1
      });
    } else {
      this.setState({
        isModalVisible: false,
        selectedVendor: {},
        selectedVendorId: -1,
        reorder_quantity: -1,
        selectedRowKey: -1
      });
      notification['error']({
        message: 'Place Order',
        description: 'Could not find vendor item for selected vendor',
        top: 65
      });
    }
  };

  toggleMissingCost = (missingCost) => {
    const { getProducts, setPageNumber, setMissingCostFilter } = this.props;

    if (missingCost){
      this.setState({ missingCostText: 'Show All' });
      setMissingCostFilter(true);
      setPageNumber(1);
      getProducts();
    } else {
      this.setState({ missingCostText: 'Show Missing Cost Only' });
      setMissingCostFilter(false);
      setPageNumber(1);
      getProducts();
    }
  }

  createDataListForPO = (vendor_items) => {
    const { selectedVendorId } = this.state;
    return vendor_items.map((vendor_item, index) => {
      if (vendor_item.vendor_id === selectedVendorId) {
        this.isVendorAvailable = true;
      }

      return {
        key: index,
        vendor_name: vendor_item && (vendor_item.vendor ? vendor_item.vendor : 'N/A'),
        vendor_title: vendor_item && (vendor_item.vendortitle ? vendor_item.vendortitle : 'N/A'),
        full_name: vendor_item && (vendor_item.full_name ? vendor_item.full_name : 'N/A'),
        cost: vendor_item && (vendor_item.cost ? formatAmount(vendor_item.cost) : 'N/A'),
        packcost: vendor_item && (vendor_item.packcost ? formatAmount(vendor_item.packcost) : 'N/A'),
        packcount: vendor_item && (vendor_item.packcount ? vendor_item.packcount : 'N/A'),
        sale_price_profit: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.sale_price_profit) ? formatAmount(vendor_item.seller_sku.sale_price_profit) : 'N/A'),
        buy_box_profit: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.buy_box_profit) ? formatAmount(vendor_item.seller_sku.buy_box_profit) : 'N/A'),
        margin: vendor_item && (vendor_item.margin ? formatPercent(vendor_item.margin) : 'N/A'),
        salespermonth: vendor_item && (vendor_item.salespermonth ? vendor_item.salespermonth : 'N/A'),
        storagefee: vendor_item && (vendor_item.storagefee ? vendor_item.storagefee : 'N/A'),
        sku: vendor_item && (vendor_item.sku ? vendor_item.sku : 'N/A'),
        break_even: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.break_even) ? vendor_item.seller_sku.break_even : 'N/A'),
        list_price: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.list_price) ? formatAmount(vendor_item.seller_sku.list_price) : 'N/A'),
        max_price: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.max_price) ? formatAmount(vendor_item.seller_sku.max_price) : 'N/A'),
        min_price: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.min_price) ? formatAmount(vendor_item.seller_sku.min_price) : 'N/A'),
        net: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.net) ? vendor_item.seller_sku.net : 'N/A'),
        vendor_id: vendor_item && (vendor_item.vendor_id ? vendor_item.vendor_id : 'N/A'),
        asin: vendor_item && (vendor_item.asin ? vendor_item.asin : 'N/A'),
        bbs: vendor_item && (vendor_item.bbs ? vendor_item.bbs : 'N/A'),
        vendor_id: vendor_item && (vendor_item.vendor_id ? vendor_item.vendor_id : 'N/A'),
        buyboxprice: vendor_item && (vendor_item.buyboxprice ? vendor_item.buyboxprice : 'N/A'),
        commissiionfee: vendor_item && (vendor_item.commissiionfee ? vendor_item.commissiionfee : 'N/A'),
        fbafee: vendor_item && (vendor_item.fbafee ? vendor_item.fbafee : 'N/A'),
        lowest_fba_offer: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.lowest_fba_offer) ? vendor_item.seller_sku.lowest_fba_offer : 'N/A'),
        lowest_fbm_offer: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.lowest_fbm_offer) ? vendor_item.seller_sku.lowest_fbm_offer : 'N/A'),
        lowest_offer_price: vendor_item && ((vendor_item.seller_sku && vendor_item.seller_sku.lowest_offer_price) ? vendor_item.seller_sku.lowest_offer_price : 'N/A'),
        small_image: vendor_item && ((vendor_item.vendorasin && vendor_item.vendorasin.small_image) ? vendor_item.vendorasin.small_image : 'N/A'),
        vendorasin_name: vendor_item && ((vendor_item.vendorasin && vendor_item.vendorasin.name) ? vendor_item.vendorasin.name : 'N/A')
      }
    })
  }

  render() {
    const { vendor_items, fetchingDataForPO, items, fetching, fetchingAggregateData, pagination, total, net_total, margin, aggregateData, vendors } = this.props;
    const { income_data, inventory_cost_data, sales_data, total_inbound_cost, total_inbound_quantity, total_sellable_cost, total_sellable_quantity } = aggregateData;
    const { isInventoryRendered, isReStockRendered, isSalesRendered, isStrandedRendered, isModalVisible, selectedVendor, reorder_quantity, selectedVendorId, missingCostText } = this.state;
    let vendorNamesList = [];

    let headerTitle = '';
    if (isInventoryRendered) {
      headerTitle = 'Inventory';
    } else if (isReStockRendered) {
      headerTitle = 'Restock';
    } else {
      headerTitle = 'Sales';
    }

    const data = [
      {
        key: '1',
        Headers: <h5>Units</h5>,
        day1: formatValue(sales_data && sales_data.last1daysales),
        day7: formatValue(sales_data && sales_data.last7daysales),
        day15: formatValue(sales_data && sales_data.last15daysales),
        day30: formatValue(sales_data && sales_data.last30daysales),
        day60: formatValue(sales_data && sales_data.last60daysales),
        day90: formatValue(sales_data && sales_data.last90daysales),
        day360: formatValue(sales_data && sales_data.last360daysales),
        inbound: formatValue(total_inbound_quantity && total_inbound_quantity),
        sellable: formatValue(total_sellable_quantity && total_sellable_quantity)
      },
      {
        key: '2',
        Headers: <h5>Amount</h5>,
        day1: formatAmount(income_data && income_data.last1dayincome),
        day7: formatAmount(income_data && income_data.last7dayincome),
        day15: formatAmount(income_data && income_data.last15dayincome),
        day30: formatAmount(income_data && income_data.last30dayincome),
        day60: formatAmount(income_data && income_data.last60dayincome),
        day90: formatAmount(income_data && income_data.last90dayincome),
        day360: formatAmount(income_data && income_data.last360dayincome),
        inbound: formatAmount(total_inbound_cost && total_inbound_cost),
        sellable: formatAmount(total_sellable_cost && total_sellable_cost)
      },
      {
        key: '3',
        Headers: <h5>Cost</h5>,
        day1: formatAmount(inventory_cost_data && inventory_cost_data.last1daycost),
        day7: formatAmount(inventory_cost_data && inventory_cost_data.last7daycost),
        day15: formatAmount(inventory_cost_data && inventory_cost_data.last15daycost),
        day30: formatAmount(inventory_cost_data && inventory_cost_data.last30daycost),
        day60: formatAmount(inventory_cost_data && inventory_cost_data.last60daycost),
        day90: formatAmount(inventory_cost_data && inventory_cost_data.last90daycost),
        day360: formatAmount(inventory_cost_data && inventory_cost_data.last360daycost),
        inbound: 'N/A',
        sellable: 'N/A'
      }
    ];
    let dataForPO = [];
    dataForPO = (vendor_items && vendor_items.length !== 0) ? this.createDataListForPO(vendor_items) : []

    if (this.isVendorAvailable) {
      dataForPO = dataForPO.filter(item => {
        if (item.vendor_id !== selectedVendorId) {
          return item;
        } else {
          this.unshiftedItem = item;
        }
      });
      dataForPO.unshift(this.unshiftedItem);
    }
    const rowSelection = {
      type: 'radio',
      onChange: (selectedRowKeys, selectedRows) => {
        if (!this.state.selectedVendorId){
          const { key } = selectedRows[0];
          const { vendor_id } = selectedRows[0];
          this.setState({ selectedVendorId: vendor_id, selectedVendor: selectedRows[0], selectedRowKey: key });
        }
         else {
          const { key } = selectedRows[0];
          this.setState({ selectedVendor: selectedRows[0], selectedRowKey: key });
         }
      },
      selectedRowKeys: (!this.state.selectedVendorId) ? [] : (this.state.selectedRowKey === -1) ? (dataForPO && dataForPO.length !== 0) && [dataForPO[0].key] : [this.state.selectedRowKey]
    };
    const content = (
      <Row>
        <Description term="ASIN">{dataForPO.length !== 0 && dataForPO[0].asin}</Description>
        <Description term="Fullfillment by">{dataForPO.length !== 0 && dataForPO[0].bbs}</Description>
        <Description term="Buy box price">{dataForPO.length !== 0 && formatAmount(dataForPO[0].buyboxprice)}</Description>
        <Description term="Comission fee">{dataForPO.length !== 0 && formatAmount(dataForPO[0].commissiionfee)}</Description>
        <Description term="FBA fee">{dataForPO.length !== 0 && formatAmount(dataForPO[0].fbafee)}</Description>
        <Description term="Lowest FBA offer">{dataForPO.length !== 0 && formatAmount(dataForPO[0].lowest_fba_offer)}</Description>
        <Description term="Lowest FBM offer">{dataForPO.length !== 0 && formatAmount(dataForPO[0].lowest_fbm_offer)}</Description>
        <Description term="Lowest offer price">{dataForPO.length !== 0 && formatAmount(dataForPO[0].lowest_offer_price)}</Description>
        <Description term="Storage Fee">{dataForPO.length !== 0 && formatAmount(dataForPO[0].storagefee)}</Description>
        <Description term="Pack cost">{dataForPO.length !== 0 && dataForPO[0].packcost}</Description>
      </Row>
    );

    if (vendors && vendors.length) {
      vendorNamesList = vendors.map(({id, name}) => {
        return <Option key={id}>{name}</Option>;
      });
    }
    return (
      <div id='mainDivForProductsModule' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px', marginTop: '-15px' }}
          title={headerTitle}
          extra={[
            <Button key='1' onClick={this.renderGridForStranded} disabled={fetching} style={{ marginRight: 10 }} type={isStrandedRendered ? "primary" : "default"}>Stranded</Button>,
            <Button key='2' onClick={this.renderGridForRestocks} style={{ marginRight: 10 }} type={isReStockRendered ? "primary" : "default"}>Restock</Button>,
            <Button key='3' onClick={this.renderGridForSales} style={{ marginRight: 10 }} type={isSalesRendered ? "primary" : "default"}>Sales</Button>,
            <Button key='4' onClick={this.renderGridForInventory} style={{ marginRight: 1 }} type={isInventoryRendered ? "primary" : "default"}>Inventory</Button>,
            <Text key='missingCostText' strong style={{marginRight:10}}>{missingCostText}:</Text>,
            <Switch key='missingCost' style={{marginRight:5}} onChange={this.toggleMissingCost}/>,
            <Select
                key='5'
                showSearch
                optionFilterProp='children'
                maxTagCount={1}
                maxTagTextLength={6}
                showSearch
                optionFilterProp='children'
                mode='multiple'
                style={{ width: '200px', marginRight: 10 }}
                placeholder='Search by Vendors'
                onChange={this.selectVendorFilter}>
                {vendorNamesList && vendorNamesList}
            </Select>,
            <Input key='6' onChange={(e) => { e.persist(); this.onKeywordFilterChange(e); }} placeholder="Search by Title/ASIN/SKU/FNSKU" style={{ width: 240 }} />
          ]}
        />
        <h5 style={{ marginLeft: '25px', marginRight: '25px', height: '15px', marginTop: 10 }}>If you just recently created skus on Amazon.com, Please allow up to 20 minutes for them to sync with Sales.support
          <span style={{ marginTop: '-7px', float: 'right' }}>
            <Popconfirm
              key='4'
              placement='bottomRight'
              title='Are you sure you want perform sync for inventory?'
              onConfirm={this.performSync}
              okText='Yes'
              cancelText='No'>
              <Button style={{ marginTop: '-7px' }} type='primary'>Sync Inventory</Button>
            </Popconfirm>
          </span>
        </h5>
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              sortingOrder={this.sortingOrder}
              rowData={items}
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
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '32px' }}>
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
        <div style={{marginTop:'14px'}} id='divForAggregateDataTable'>
          <Spin tip="Loading..." spinning={fetchingAggregateData}>
            <div style={{ height: '156px', backgroundColor: '#FAFAFA', borderTop: '1px', solid: '#DDDDDD', boxShadow: '0px 2px 3px rgba(0, 0, 0, 0.08) inset' }}>
              <Table bordered={true} pagination={false} columns={columnsForAggregateData} dataSource={data} size="small" />
            </div>
          </Spin>
        </div>

        <Modal
          width="70%"
          bodyStyle={dataForPO.length ? { height: '50%' } : { height: '30%' }}
          title="Purchase Order"
          visible={isModalVisible}
          okText='Place order'
          cancelText='Close'
          okButtonProps={(this.isVendorAvailable) || (this.state.selectedRowKey !== -1)  ? { disabled: false } : { disabled: true }}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          onOk={this.placeOrder}
          onCancel={this.closeModal}>
          <Spin tip="Loading..." spinning={fetchingDataForPO} style={{ height: '100%' }}>
            <div>
              {dataForPO.length !==0 &&
                <div>
                  <PageHeader
                    title={dataForPO[0].vendorasin_name}
                    extra={[
                      <img key={1} style={{border: '1px solid'}} height={80} width={80} src={(dataForPO[0].small_image && dataForPO[0].small_image !== 'N/A') ? dataForPO[0].small_image : '/assets/no-image.png'} />
                    ]}>
                    <div className="wrap">
                      <div className="content padding">{content}</div>
                    </div>
                  </PageHeader>
                </div>
              }
              <Table scroll={{ x: 'max-content', y: 240 }} rowSelection={rowSelection} pagination={false} columns={columnsForPO} dataSource={dataForPO} size="small" />
              <InputNumber style={{ marginTop: 20 }} min={1} defaultValue={reorder_quantity} onChange={this.saveReorderQuantity} /> Reorder Quantity
            </div>
          </Spin>
        </Modal>
      </div>
    );
  }
}

export default Grid;
