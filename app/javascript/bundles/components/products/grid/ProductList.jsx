import React from 'react';
import _, { round } from 'lodash';
import moment from 'moment';
import { notification, Spin, Typography, Switch, Popconfirm, Pagination, Icon, PageHeader, Tag, Input, Row, Col, Select, Button, Checkbox, Tooltip } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import customDropDownFilter from '../../ag-grid/customDropdownFilter.jsx';
import { CONDITION_TYPE } from '../../../constants/products';
import ProductDetailModal from './ProductDetailModal.jsx';
import { exportAsXlsx } from '../../../actions/utils/export';

import SuperSelect from '../../customComponents/SuperSelect.jsx';
import OrdersProgressDrawer from '../../purchaseOrders/OrdersProgress.jsx';

const { Option } = Select;
const { Text } = Typography;
const { Group } = Input;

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
    const { getProducts, getAggregateDataForProducts, fetchVendorNames, setMissingCostFilter, setInventoryProdPageNumber } = this.props;
    const { allInventory } = this.state;
    fetchVendorNames(null, true);
    getProducts(allInventory ? 'Affiliates' : null);
    getAggregateDataForProducts(allInventory ? 'Affiliates' : null).then(() => {
      var url = new URL(window.location.href);
      if (url.searchParams.get("missing-cost") == "active") {
        this.setState({ missingCostText: 'All', missingCostFilter: true });
        setMissingCostFilter(true);
        setInventoryProdPageNumber(1);
      }
    });
  }

  componentDidUpdate(prevProps) {
    const { isInventoryRendered, isReStockRendered, isSalesRendered, isStrandedRendered } = this.props;
    const {
      isInventoryRendered: prev_isInventoryRendered,
      isReStockRendered: prev_isReStockRendered,
      isSalesRendered: prev_isSalesRendered,
      isStrandedRendered: prev_isStrandedRendered
    } = prevProps;

    if (prev_isStrandedRendered !== isStrandedRendered && isStrandedRendered) {
      this.renderGridForStranded()
    }
    else if (prev_isSalesRendered !== isSalesRendered && isSalesRendered) {
      this.renderGridForSales()
    }
    else if (prev_isReStockRendered !== isReStockRendered && isReStockRendered) {
      this.renderGridForRestocks()
    }
    else if (prev_isInventoryRendered !== isInventoryRendered && isInventoryRendered) {
      this.renderGridForInventory()
    }
  }


  isVendorAvailable = false;
  unshiftedItem = {};

  maxPriceSetter = (params) => {
    if (params.newValue !== params.oldValue) {
      if (!(isNaN(params.newValue)) && params.newValue > 0 && params.newValue <= 9999) {
        const { data } = params;
        const { updateProductInformation } = this.props;
        const { id, cost, min_price, pack_count } = data;
        updateProductInformation(id, { cost, min_price, max_price: params.newValue, pack_count });
        return true;
      } else {
        if (params.newValue > 9999) {
          notification['warning']({
            message: 'Please enter an amount upto $9999!',
            duration: 3,
            top: 65
          });

          return false;
        } else {

          notification['warning']({
            message: 'Please enter a valid amount!',
            duration: 3,
            top: 65
          });
          return false;
        }
      }
    }

    return false;
  }
  minPriceSetter = (params) => {
    if (params.newValue !== params.oldValue) {
      if (!(isNaN(params.newValue)) && params.newValue > 0 && params.newValue <= 9999) {
        const { data } = params;
        const { updateProductInformation } = this.props;
        const { id, cost, max_price, pack_count } = data;
        updateProductInformation(id, { cost, min_price: params.newValue, max_price, pack_count });
        return true;
      } else {
        if (params.newValue > 9999) {
          notification['warning']({
            message: 'Please enter an amount upto $9999!',
            duration: 3,
            top: 65
          });

          return false;
        } else {
          notification['warning']({
            message: 'Please enter a valid amount!',
            duration: 3,
            top: 65
          });
          return false;
        }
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
      },
      exportRenderer: ({ value }) => value || 'N/A'
    },
    {
      colId: 'user',
      headerName: 'User',
      field: 'user.full_name',
      width: 120
    },
    {
      colId: 'email',
      headerName: 'Email',
      field: 'user.email',
      width: 170
    },
    {
      colId: 'company',
      headerName: 'Company',
      field: 'user.company.name',
      width: 100
    },
    {
      colId: 'saturation',
      headerName: 'Saturation',
      field: 'saturation_beta',
      width: 110,
      cellRenderer: ({ value }) => formatPercent(value),
    },
    {
      headerName: 'ASIN',
      field: 'asin',
      width: 120,
      filter: false,
      cellRenderer: ({ value }) => `<a target="_blank" href='https://www.amazon.com/gp/product/${value}'>${value}</a>`,
      exportRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Seller SKU',
      field: 'sku',
      width: 135,
      filter: false
    }, {
      headerName: 'Vendor SKU',
      field: 'vendor_skus',
      width: 135,
      filter: false
    }, {
      headerName: 'Vendor UPC',
      field: 'vendor_upcs',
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
        } else if (value === false) {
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
          exportRenderer: ({ value }) => formatAmount(value),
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
          cellRendererFramework: ({ value }) => {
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
          cellRenderer: ({ value }) => formatAmount(value),
        },
        {
          headerName: 'List',
          field: 'price',
          width: 85,
          suppressMenu: true,
          headerTooltip: "List",
          cellRenderer: ({ value }) => formatAmount(value),
        }, {
          headerName: 'BuyBox',
          field: 'buy_box_price',
          width: 85,
          suppressMenu: true,
          headerTooltip: "BuyBox",
          cellRenderer: ({ value }) => formatAmount(value),
        }, {
          headerName: 'Lowest FBA',
          field: 'lowest_fba_offer',
          width: 85,
          suppressMenu: true,
          headerTooltip: "Lowest FBA",
          cellRenderer: ({ value }) => formatAmount(value),
        }, {
          headerName: 'Lowest FBM',
          field: 'lowest_fbm_offer',
          width: 85,
          suppressMenu: true,
          headerTooltip: "Lowest FBM",
          cellRenderer: ({ value }) => formatAmount(value),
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
          headerName: 'Expire in 3 Month',
          field: 'quanity_to_be_expired_in_month',
          suppressMenu: true,
          headerTooltip: "Expire in 3 Month",
          width: 50,
          cellRenderer: ({ value }) => value || 0
        }, {
          headerName: 'Unsellable',
          field: 'unsellable_quantity',
          suppressMenu: true,
          headerTooltip: "Unsellable",
          width: 60,
        },
        {
          headerName: 'FC Transfer',
          field: 'reserved_fc_transfers',
          suppressMenu: true,
          headerTooltip: 'FC Tranfer',
          width: 50,
          cellRenderer: ({ value }) => value || 0
        },
        {
          headerName: 'FC Processing',
          field: 'reserved_fc_processing',
          suppressMenu: true,
          headerTooltip: 'FC Processing',
          width: 50,
          cellRenderer: ({ value }) => value || 0
        },
        {
          headerName: 'Customer Order',
          field: 'reserved_customerorders',
          suppressMenu: true,
          headerTooltip: 'Customer Order',
          width: 50,
          cellRenderer: ({ value }) => value || 0
        },
        {
          headerName: 'Researching',
          field: 'researching_quantity',
          suppressMenu: true,
          headerTooltip: 'Researching',
          width: 50,
          cellRenderer: ({ value }) => value || 0
        },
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
          cellRenderer: ({ value }) => formatAmount(value),
        }, {
          headerName: 'Order Handling',
          field: 'expected_order_handling_fee',
          width: 65,
          suppressMenu: true,
          headerTooltip: "Order Handling",
          cellRenderer: ({ value }) => formatAmount(value),
        }, {
          headerName: 'Pick Pack',
          field: 'expected_pick_pack_fee',
          width: 65,
          suppressMenu: true,
          headerTooltip: "Pick Pack",
          cellRenderer: ({ value }) => formatAmount(value),
        }, {
          headerName: 'Referral',
          field: 'expected_referral_fee',
          width: 65,
          suppressMenu: true,
          headerTooltip: "Referral",
          cellRenderer: ({ value }) => formatAmount(value),
        }, {
          headerName: 'Weight Handling',
          field: 'expected_weight_handling_fee',
          width: 65,
          suppressMenu: true,
          headerTooltip: "Weight Handling",
          cellRenderer: ({ value }) => formatAmount(value),
        }, {
          headerName: 'Total',
          field: 'total_fba_fee',
          width: 65,
          suppressMenu: true,
          headerTooltip: "Total",
          cellRenderer: ({ value }) => formatAmount(value),
        }
      ]
    }, {
      headerName: 'Inventory Age',
      children: [
        { headerName: '0-90', width: 45, suppressMenu: true, headerTooltip: "0-90", field: 'age_0_90' },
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
      cellRenderer: ({ value }) => {
        return ((value === true) ? 'Yes' : 'No');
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
          cellStyle: { 'background-color': 'yellow' },
          cellRenderer: ({ value }) => (value === 0 || value ? value : 'N/A')
        }, {
          headerName: 'Excess Units',
          field: 'excess_units',
          width: 60,
          suppressMenu: true,
          headerTooltip: "Excess Units",
          filter: false,
        }, {
          headerName: 'Status',
          field: 'restock_status',
          width: 100,
          headerTooltip: "SKU Current Restock Status",
          pinned: 'right',
          cellRendererFramework: ({ data, node } = {}) => {
            const { restock_status, id } = data || {};
            const { setEnableStatusForRestock } = this.props || {};
            let nodeToBeUpdated = node;

            return (
              <Switch
                unCheckedChildren='Disabled'
                checkedChildren='Enabled'
                defaultChecked={restock_status}
                onChange={(value) => {
                  setEnableStatusForRestock({ restock_status: value, id }).then(({ data: { seller_sku } = {} } = {}) => {
                    if (seller_sku) {
                      nodeToBeUpdated.data = seller_sku;
                      this.gridApi.redrawRows({
                        rowNodes: [nodeToBeUpdated]
                      });
                    }
                  });
                }}
              />
            );
          }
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
      cellRenderer: ({ value }) => formatAmount(value),
    }, {
      headerName: 'Sales price profit',
      field: 'sale_price_profit',
      width: 80,
      suppressMenu: true,
      headerTooltip: "Sales price profit",
      filter: false,
      pinned: false,
      cellRenderer: ({ value }) => formatAmount(value),
    }, {
      headerName: 'Buy box profit',
      field: 'buy_box_profit',
      width: 80,
      suppressMenu: true,
      headerTooltip: "Buy box profit",
      filter: false,
      pinned: false,
      cellRenderer: ({ value }) => formatAmount(value)
    }, {
      headerName: 'Margin',
      field: 'margin',
      width: 80,
      suppressMenu: true,
      headerTooltip: "Margin",
      pinned: false,
      filter: false,
      cellRenderer: ({ value }) => formatPercent(value),
    }, {
      headerName: 'Net',
      field: 'net',
      pinned: false,
      width: 80,
      suppressMenu: true,
      headerTooltip: "Net",
      filter: false,
      cellRenderer: ({ value }) => formatAmount(value),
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
          cellRenderer: ({ value }) => formatAmount(value),
        }, {
          headerName: '30 Days',
          field: 'estimated_profit_for_30_days',
          width: 90,
          suppressMenu: true,
          headerTooltip: "30 Days",
          cellRenderer: ({ value }) => formatAmount(value),
        }, {
          headerName: '60 Days',
          field: 'estimated_profit_for_60_days',
          width: 90,
          suppressMenu: true,
          headerTooltip: "60 Days",
          cellRenderer: ({ value }) => formatAmount(value),
        }
      ]
    }, {
      headerName: 'Actions',
      field: 'actions',
      width: 170,
      sortable: false,
      pinned: 'right',
      sortable: false,
      cellRendererFramework: ({ data, node }) => {
        const { getDataForOrderPlacement, onSendToPo } = this.props;
        const { id, reorder_quantity, vendor_id } = data;
        const { isInventoryRendered } = this.state;
        const BtnSendToPo = (
          <Tooltip title='Send to PO'>
            <Button
              size='small'
              style={{ marginRight: '5px' }}
              onClick={() => {
                this.setState({ isModalVisible: true, reorder_quantity, selectedVendorId: vendor_id });
                getDataForOrderPlacement(Number(id));
                onSendToPo();
              }}>
              <Icon type="shopping" />
              Send to PO
            </Button>
          </Tooltip>
        );

        const workorderHistory = (
          <Tooltip title='Workorder History'>
            <Button
              size='small'
              icon='unordered-list'
              onClick={() => this.handleOpenProductDetailModal({ node })}>
            </Button>
          </Tooltip>
        )

        return (
          <div>
            {reorder_quantity > 0 && BtnSendToPo}
            {isInventoryRendered && workorderHistory}
          </div>
        );
      }
    }];


  state = {
    selectedVendorId: -1,
    selectedRowKey: -1,
    reorder_quantity: -1,
    selectedVendor: {},
    isModalVisible: false,
    missingCostText: 'Missing Cost',
    allInventory: false,
    selectedNode: {},
    isProductDetailModalOpen: false,
    missingCostFilter: false,
    isLoadingOrdersSummary: false,
    openOrdersDrawer: false,
  }

  handleOpenProductDetailModal = ({ node }) => {
    const { getProductDetail } = this.props;

    this.setState({
      isProductDetailModalOpen: true,
      selectedNode: node
    });

    const { data } = node || {};
    const { id } = data || {};

    getProductDetail({ id });
  }


  onPageSizeChange = (current, pageSize) => {
    const { setInventoryProdPageNumber, setInventoryProdPageSize, getProducts } = this.props;
    const { allInventory } = this.state;

    setInventoryProdPageNumber(1);
    setInventoryProdPageSize(pageSize);
    getProducts(allInventory ? 'Affiliates' : null);
  }

  onPageChange = (pageNumber) => {
    const { setInventoryProdPageNumber, getProducts } = this.props;
    const { allInventory } = this.state;
    setInventoryProdPageNumber(pageNumber);
    getProducts(allInventory ? 'Affiliates' : null);
  }

  onKeywordFilterChange = _.debounce(function (event) {
    const { setKeywordFilter, setInventoryProdPageNumber, getProducts, getAggregateDataForProducts } = this.props;
    const { allInventory } = this.state;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setInventoryProdPageNumber(1);
    getProducts(allInventory ? 'Affiliates' : null);
    getAggregateDataForProducts(allInventory ? 'Affiliates' : null);
  }, 500)

  onSortChange = (params) => {
    const { setSortOptions, getProducts } = this.props;
    const { allInventory } = this.state;
    const sort = params.api.getSortModel();
    if (sort[0]) {
      let sortOptions = {};
      if (sort.length > 0) {
        sort.forEach(({ colId, sort }) => {
          sortOptions[colId] = sort
        });
      }

      setSortOptions(sortOptions);
      getProducts(allInventory ? 'Affiliates' : null);
    }
  }

  saveReorderQuantity = (value) => {
    this.setState({ reorder_quantity: value });
  }

  onFilterChange = (params) => {
    const { setInventoryProdPageNumber, setGridFilters, getProducts, getAggregateDataForProducts, vendors } = this.props;
    const { allInventory } = this.state;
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
    setInventoryProdPageNumber(1);
    getAggregateDataForProducts(allInventory ? 'Affiliates' : null);
    getProducts(allInventory ? 'Affiliates' : null);
  }
  refreshGrid = () => {
    const { getProducts } = this.props;
    const { allInventory } = this.state;
    getProducts(allInventory ? 'Affiliates' : null);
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
    // this.gridApi.filterManager.onFilterChanged();

    this.completeColumnsList = this.columnApi.getColumnState();
    this.renderGridForInventory();
  }

  renderGridForStranded = () => {
    const { setStrandedFilter, setInventoryProdPageNumber } = this.props;
    const { allInventory } = this.state;

    setStrandedFilter(true);
    setInventoryProdPageNumber(1);
    const columnsListForRestocks = this.completeColumnsList.filter(columns => columns.colId === 'inbound_quantity' || columns.colId === 'reserved_quantity' || columns.colId === 'researching_quantity' || columns.colId === 'reserved_fc_processing' || columns.colId === 'reserved_fc_transfers' || columns.colId === 'reserved_customerorders' || columns.colId === 'fulfillable_quantity' || columns.colId === 'unsellable_quantity' || columns.colId === 'asin' || columns.colId === 'fnsku' || columns.colId === 'stranded' || columns.colId === 'sku' || columns.colId === 'item_name' || columns.colId === 'last30daysales' || (columns.colId == 'user' && allInventory) || (columns.colId == 'email' && allInventory) || (columns.colId == 'company' && allInventory) || (columns.colId == 'saturation' && allInventory))
    this.columnApi.setColumnState(columnsListForRestocks);
    this.gridApi.setSortModel([{
      colId: 'stranded',
      sort: 'desc'
    }]);
  }

  renderGridForRestocks = () => {
    const { setStrandedFilter, setInventoryProdPageNumber } = this.props;
    const { allInventory } = this.state;

    setInventoryProdPageNumber(1);
    setStrandedFilter(false);
    const columnsListForRestocks = this.completeColumnsList.filter(columns => columns.colId === 'actions' || columns.colId === 'estimated_profit_for_7_days' || columns.colId === 'estimated_profit_for_30_days' || columns.colId === 'estimated_profit_for_60_days' || columns.colId === 'inbound_quantity' || columns.colId === 'reserved_quantity' || columns.colId === 'fulfillable_quantity' || columns.colId === 'unsellable_quantity' || columns.colId === 'researching_quantity' || columns.colId === 'reserved_fc_processing' || columns.colId === 'reserved_fc_transfers' || columns.colId === 'reserved_customerorders' || columns.colId === 'asin' || columns.colId === 'fnsku' || columns.colId === 'sku' || columns.colId === 'item_name' || columns.colId === 'sales_velocity_for' || columns.colId === 'stock_days_remaining' || columns.colId === 'excess_units' || columns.colId === 'restock_status' || columns.colId === 'reorder_quantity' || columns.colId === 'days_of_sale' || columns.colId === 'last30daysales' || (columns.colId == 'user' && allInventory) || (columns.colId == 'email' && allInventory) || (columns.colId == 'company' && allInventory) || (columns.colId == 'saturation' && allInventory))
    this.columnApi.setColumnState(columnsListForRestocks);
    this.columnApi.setColumnsPinned(['estimated_profit_for_7_days', 'estimated_profit_for_30_days', 'estimated_profit_for_60_days'], 'right');
    this.gridApi.setSortModel([{
      colId: 'reorder_quantity',
      sort: 'desc'
    }]);
  }

  renderGridForSales = () => {
    this.gridApi.setSortModel([{}]);
    const { setStrandedFilter, setInventoryProdPageNumber, getProducts } = this.props;
    const { allInventory } = this.state;

    setInventoryProdPageNumber(1);
    setStrandedFilter(false);
    const columnsListForSales = this.completeColumnsList.filter(columns => columns.colId === 'break_even' || columns.colId === 'sale_price_profit' || columns.colId === 'buy_box_profit' || columns.colId === 'margin' || columns.colId === 'net' || columns.colId === 'estimated_profit_for_7_days' || columns.colId === 'estimated_profit_for_30_days' || columns.colId === 'estimated_profit_for_60_days' || columns.colId === 'max_price' || columns.colId === 'min_price' || columns.colId === 'lowest_fbm_offer' || columns.colId === 'lowest_fba_offer' || columns.colId === 'buy_box_price' || columns.colId === 'price' || columns.colId === 'cost' || columns.colId === 'fnsku' || columns.colId === 'sku' || columns.colId === 'item_name' || columns.colId === 'last1daysales' || columns.colId === 'last7daysales' || columns.colId === 'last30daysales' || columns.colId === 'last90daysales' || columns.colId === 'sales_rank' || columns.colId === 'last360daysales' || columns.colId === 'bundle_cost' || columns.colId === 'pack_count' || (columns.colId == 'user' && allInventory) || (columns.colId == 'email' && allInventory) || (columns.colId == 'company' && allInventory) || (columns.colId == 'saturation' && allInventory))
    this.columnApi.setColumnState(columnsListForSales);
    getProducts(allInventory ? 'Affiliates' : null);
  }

  renderGridForInventory = () => {
    this.gridApi.setSortModel([{}]);
    const { setStrandedFilter, setInventoryProdPageNumber, getProducts } = this.props;
    const { allInventory } = this.state;

    setInventoryProdPageNumber(1);
    setStrandedFilter(false);
    const columnsListForInventory = this.completeColumnsList.filter(columns => columns.colId === 'recent_vendor.name' || columns.colId === 'researching_quantity' || columns.colId === 'reserved_fc_processing' || columns.colId === 'reserved_fc_transfers' || columns.colId === 'reserved_customerorders' || columns.colId === 'amazon_selling' || columns.colId === 'vendor_upcs' || columns.colId === 'vendor_skus' || columns.colId === 'total_fba_fee' || columns.colId === 'expected_weight_handling_fee' || columns.colId === 'expected_referral_fee' || columns.colId === 'expected_pick_pack_fee' || columns.colId === 'expected_order_handling_fee' || columns.colId === 'expected_fullfillment_fee' || columns.colId === 'fulfillment_channel' || columns.colId === 'item_condition' || columns.colId === 'status' || columns.colId === 'updated_at' || columns.colId === 'created_at' || columns.colId === 'open_date' || columns.colId === 'unsellable_quantity' || columns.colId === 'break_even' || columns.colId === 'fulfillable_quantity' || columns.colId === 'reserved_quantity' || columns.colId === 'inbound_quantity' || columns.colId === 'buy_box_profit' || columns.colId === 'sale_price_profit' || columns.colId === 'margin' || columns.colId === 'net' || columns.colId === 'asin' || columns.colId === 'fnsku' || columns.colId === 'sku' || columns.colId === 'item_name' || columns.colId === 'age_365_plus' || columns.colId === 'age_271_360' || columns.colId === 'age_181_270' || columns.colId === 'age_91_180' || columns.colId === 'age_0_90' || (columns.colId == 'user' && allInventory) || (columns.colId == 'email' && allInventory) || (columns.colId == 'company' && allInventory) || (columns.colId == 'saturation' && allInventory) || columns.colId === 'actions' || columns.colId === 'quanity_to_be_expired_in_month')
    this.columnApi.setColumnState(columnsListForInventory);
    getProducts(allInventory ? 'Affiliates' : null);
  }

  handleSelectionChange = (params) => {
    const result = params.api.getSelectedNodes().map(({ data }) => ({
      id: data.id,
      reorder_quantity: data.reorder_quantity
    }));
  }

  selectVendorFilter = (vendorIds) => {
    const { setVendorNameFilter, setInventoryProdPageNumber, getProducts, getAggregateDataForProducts } = this.props;
    const { allInventory } = this.state;
    vendorIds = vendorIds.map((vendorId) => Number(vendorId));

    setVendorNameFilter(vendorIds);
    setInventoryProdPageNumber(1);
    getProducts(allInventory ? 'Affiliates' : null);
  }

  selectSkipFromCalculation = (skip_from_calculation) => {
    const { setSkipFromCalculationFilter, setInventoryProdPageNumber, getProducts, getAggregateDataForProducts } = this.props;
    const { allInventory } = this.state;

    setSkipFromCalculationFilter(skip_from_calculation);
    setInventoryProdPageNumber(1);
    getProducts(allInventory ? 'Affiliates' : null);
    getAggregateDataForProducts(allInventory ? 'Affiliates' : null);
  }

  performSync = () => {
    const { syncInventory } = this.props;
    syncInventory().then((result) => {
      const { status } = result;
      if (status === 200) {
        notification.success({
          message: 'Started synching the inventory',
          description: 'It may take 20 minutes to update',
          duration: 11,
          top: 65
        });
      } else {
        notification.error({
          message: 'Inventory Sync',
          description: 'Error in inventory synching',
          top: 65
        });
      }
    })
  }

  toggleMissingCost = (missingCost) => {
    const { getProducts, setInventoryProdPageNumber, setMissingCostFilter } = this.props;
    const { allInventory } = this.state;

    if (missingCost) {
      this.setState({ missingCostText: 'All', missingCostFilter: true });
      setMissingCostFilter(true);
      setInventoryProdPageNumber(1);
      getProducts(allInventory ? 'Affiliates' : null);
    } else {
      this.setState({ missingCostText: 'Missing Cost', missingCostFilter: false });
      setMissingCostFilter(false);
      setInventoryProdPageNumber(1);
      getProducts(allInventory ? 'Affiliates' : null);
    }
  }

  handleExportAsXslx = () => {
    const { getExportProducts } = this.props;
    const { allInventory } = this.state;

    getExportProducts({
      inventoryOf: allInventory ? 'Affiliates' : null,
      withoutPagination: true
    })
      .then(({ products }) => {
        if (!products || !products.length) return;

        const columns = this.columnApi
          .getAllDisplayedColumns()
          .map(({ colDef }) => colDef)
          .filter(({ headerName }) => headerName && headerName !== 'Actions');

        exportAsXlsx({
          gridData: products,
          columns,
          sheetName: 'Products',
          fileName: `Products_${Date.now()}`,
        });
      });
  }

  handleOnChangeInventoryToggle = (allInventory) => {
    const { getProducts, getAggregateDataForProducts, fetchVendorNames } = this.props;

    this.setState({ allInventory });
    [
      { id: 'user', value: allInventory },
      { id: 'email', value: allInventory },
      { id: 'company', value: allInventory },
      { id: 'saturation', value: allInventory },
    ]
      .forEach(({ id, value }) =>
        this.columnApi.setColumnVisible(id, value));

    getProducts(allInventory ? 'Affiliates' : null);
    getAggregateDataForProducts(allInventory ? 'Affiliates' : null);
    fetchVendorNames(allInventory ? 'Affiliates' : null);
  }

  setFilterExpireInMonth = ({ target: { checked } }) => {
    const { getProducts, getAggregateDataForProducts, setExpireInMonthFilter, setInventoryProdPageNumber, fetchVendorNames } = this.props;
    const { allInventory } = this.state;

    setExpireInMonthFilter({ isExpireInMonth: checked });
    setInventoryProdPageNumber(1);

    getProducts(allInventory ? 'Affiliates' : null);
    getAggregateDataForProducts(allInventory ? 'Affiliates' : null);
    fetchVendorNames(allInventory ? 'Affiliates' : null);
  }

  openOrdersDrawer = () => {
    this.setState({ isLoadingOrdersSummary: true })
    const { getOrdersDetails } = this.props;
    getOrdersDetails().then(() => {
      this.setState({ openOrdersDrawer: true, isLoadingOrdersSummary: false })
    })
  }

  closeOrderDrawer = () => {
    this.setState({ openOrdersDrawer: false })
  }

  render() {
    const { items, fetching, fetchingVendors, pagination, total, vendors, currentUser, isInventoryRendered, isReStockRendered, isSalesRendered, isStrandedRendered } = this.props;
    let { last_sync_at } = this.props;
    const { missingCostText, missingCostFilter, isLoadingOrdersSummary } = this.state;
    let vendorNamesList = [];

    const isAffiliateManager = currentUser && (currentUser.is_affiliate_manager || currentUser.worker_of_affiliate);

    if (last_sync_at) {
      last_sync_at = moment(last_sync_at).format('DD/MM/YYYY HH:MM')
    } else {
      last_sync_at = 'N/A';
    }

    let headerTitle = '';
    if (isInventoryRendered) {
      headerTitle = 'Inventory';
    } else if (isReStockRendered) {
      headerTitle = 'Restock';
    } else {
      headerTitle = 'Sales';
    }

    if (vendors && vendors.length) {
      vendorNamesList = vendors.map(({ id, name, full_name, email }) => {
        return <Option key={id}>{`${name} - ${full_name && full_name.trim() ? full_name : email}`}</Option>;
      });
    }
    return (
      <>
        <PageHeader
          style={{ height: '58px', marginTop: '-15px', width: 'calc(100vw - 207px)' }}
          title={
            <div style={{ marginLeft: '-12px' }}>
              {headerTitle}
            </div>
          }
          extra={
            <div style={{ width: 'calc(100vw - 350px)' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                <Checkbox
                  onClick={this.setFilterExpireInMonth}
                  style={{ marginRight: '3px' }}>
                  Expire in 3 Month
                </Checkbox>
                <Switch
                  unCheckedChildren='Missing Cost'
                  checkedChildren='All'
                  key='missingCost'
                  checked={missingCostFilter}
                  style={{ marginRight: 5, width: '120px' }}
                  onChange={this.toggleMissingCost}
                />
                <SuperSelect
                  key='5'
                  loading={fetchingVendors}
                  showSearch
                  optionFilterProp='children'
                  maxTagCount={1}
                  maxTagTextLength={6}
                  showSearch
                  optionFilterProp='children'
                  mode='multiple'
                  style={{ width: '200px', marginRight: 3 }}
                  placeholder='Search by Vendors'
                  onChange={this.selectVendorFilter}
                  notFoundContent={
                    <div style={{ textAlign: 'center' }}>
                      Not Found
                    </div>
                  }>
                  {vendorNamesList}
                </SuperSelect>
                {
                  isAffiliateManager
                  && (
                    <Select
                      key='7'
                      getPopupContainer={trigger => trigger.parentNode}
                      optionFilterProp='children'
                      optionFilterProp='children'
                      allowClear={true}
                      style={{ width: '150px', marginRight: 3 }}
                      placeholder='Profit Calculation'
                      onChange={this.selectSkipFromCalculation}>
                      <Option key={'no'}>Included</Option>
                      <Option key={'yes'}>Excluded</Option>
                    </Select>
                  )
                }

                <Input
                  onChange={(e) => { e.persist(); this.onKeywordFilterChange(e); }}
                  placeholder="Search by Title/ASIN/SKU/FNSKU"
                  style={{ width: 240 }}
                />
                {isInventoryRendered ? <Button
                  style={{ marginLeft: '3px' }}
                  key='orders_drawer'
                  type='primary'
                  onClick={this.openOrdersDrawer}
                  loading={isLoadingOrdersSummary}
                >
                  PO Summary
                </Button> : null}
                <Tooltip title='Export as xlsx'>
                  <Button
                    style={{ marginLeft: '3px' }}
                    type='primary'
                    onClick={this.handleExportAsXslx}
                    icon='export'
                  />
                </Tooltip>
              </div>
            </div>
          }
        />
        <h5 style={{ marginLeft: '10px', marginRight: '15px', height: 'fit-content', marginTop: '10px', display: 'flex', justifyContent: 'space-between' }}>If you just recently created skus on Amazon.com, Please allow up to 20 minutes for them to sync with Sales.support
          <span style={{ marginTop: '-7px', float: 'right' }}>
            <strong> Last Sync At: </strong> {last_sync_at} &nbsp;
            <Popconfirm
              key='4'
              placement='bottomRight'
              title='Are you sure you want perform sync for inventory?'
              onConfirm={this.performSync}
              okText='Yes'
              cancelText='No'>
              <Button type='primary'>Sync Inventory</Button>
            </Popconfirm>
          </span>
        </h5>
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: 'calc(100% - 119px)', padding: '10px' }}>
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
        <div style={{ marginTop: '-116px', marginBottom: '3px', height: '40px' }}>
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
          <ProductDetailModal
            {...this.state}
            {...this.props}
            onClose={() => this.setState({ isProductDetailModalOpen: false })}
          />
        </div>

        <OrdersProgressDrawer
          {...this.props}
          {...this.state}
          close={this.closeOrderDrawer}
        />

      </>
    );
  }
}

export default Grid;
