import { combineReducers } from 'redux';

const initialState = {
  fetchingForGrid: false,
  fetchingForGraphData: false,
  products: [],
  vendors: [],
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  aggregate_data: {},
  graph_data: {},
  skus_without_cost: 0
};
const calculateGraphData = ( data ) => {
  let graph_total_amazon_fee = [];
  let total_amazon_fee = 0;
  let total_amazon_fee_fulfilled_by_merchant = 0;
  let total_amazon_fee_fulfilled_by_amazon = 0;

  let graph_total_orders = [];

  let total_sale_amount = 0;
  let total_sale_amount_fulfilled_by_amazon = 0;
  let total_sale_amount_fulfilled_by_merchant = 0;

  let grap_total_sale_cost_price = [];
  let total_sale_cost_price = 0;
  let total_sale_cost_price_fulfilled_by_amazon = 0;
  let total_sale_cost_price_fulfilled_by_merchant = 0;

  let graph_total_taxes = data?.total_taxes;

  let graph_total_promotions = [];
  let total_promotions = 0;
  let total_promotions_fulfilled_by_amazon = 0;
  let total_promotions_fulfilled_by_merchant = 0;

  let graph_total_other_finances = [];
  let total_other_finances = 0;
  let total_other_finances_fulfilled_by_amazon = 0;
  let total_other_finances_fulfilled_by_merchant = 0;

  let total_gross_profit = 0;
  let total_gross_profit_fulfilled_by_amazon = 0;
  let total_gross_profit_fulfilled_by_merchant = 0;

  let graph_total_net_profit = [];
  let total_net_profit = 0;
  let total_net_profit_fulfilled_by_amazon = 0;
  let total_net_profit_fulfilled_by_merchant = 0;

  let graph_total_units_sold = [];
  let total_units_sold = 0;
  let total_units_sold_fulfilled_by_amazon = 0;
  let total_units_sold_fulfilled_by_merchant = 0;
  if (data) {
    Object.entries(data).forEach(([key, value]) => {
      switch (key) {
          case 'total_amazon_fee_by_fbm':
          case 'total_amazon_fee_by_fba': {
            for (var i = 0; i < value.length; i++) {
              if (graph_total_amazon_fee[i]) {
                graph_total_amazon_fee[i] = [value[i][0], parseFloat(graph_total_amazon_fee[i][1]) + parseFloat(value[i][1])]
              } else {
                graph_total_amazon_fee.push([value[i][0], parseFloat(value[i][1])])
              }
              if (key === 'total_amazon_fee_by_fbm') {
                total_amazon_fee_fulfilled_by_merchant += parseFloat(value[i][1]);
              } else {
                total_amazon_fee_fulfilled_by_amazon += parseFloat(value[i][1]);
              }
              total_amazon_fee += parseFloat(value[i][1]);
            }
            break;
          }
          case 'total_orders_by_fbm':
          case 'total_orders_by_fba': {
            for (var i = 0; i < value.length; i++) {
              if (graph_total_orders[i]) {
                graph_total_orders[i] = [value[i][0], parseFloat(graph_total_orders[i][1]) + parseFloat(value[i][1])]
              } else {
                graph_total_orders.push([value[i][0], parseFloat(value[i][1])])
              }
            }
            break;
          }
          case 'total_sale_amount_by_fbm':
          case 'total_sale_amount_by_fba': {
            for (var i = 0; i < value.length; i++) {
              if (key === 'total_sale_amount_by_fbm') {
                total_sale_amount_fulfilled_by_merchant += parseFloat(value[i][1]);
              } else {
                total_sale_amount_fulfilled_by_amazon += parseFloat(value[i][1]);
              }
              total_sale_amount += parseFloat(value[i][1]);
            }
            break;
          }
          case 'total_sale_cost_price_by_fbm':
          case 'total_sale_cost_price_by_fba': {
            for (var i = 0; i < value.length; i++) {
              if (grap_total_sale_cost_price[i]) {
                grap_total_sale_cost_price[i] = [value[i][0], parseFloat(grap_total_sale_cost_price[i][1]) + parseFloat(value[i][1])]
              } else {
                grap_total_sale_cost_price.push([value[i][0], parseFloat(value[i][1])])
              }
              if (key === 'total_sale_cost_price_by_fbm') {
                total_sale_cost_price_fulfilled_by_merchant += parseFloat(value[i][1]);
              } else {
                total_sale_cost_price_fulfilled_by_amazon += parseFloat(value[i][1]);
              }
              total_sale_cost_price += parseFloat(value[i][1]);
            }
            break;
          }
          case 'total_promotions_by_fbm':
          case 'total_promotions_by_fba': {
            for (var i = 0; i < value.length; i++) {
              if (graph_total_promotions[i]) {
                graph_total_promotions[i] = [value[i][0], parseFloat(graph_total_promotions[i][1]) + parseFloat(value[i][1])]
              } else {
                graph_total_promotions.push([value[i][0], parseFloat(value[i][1])])
              }
              if (key === 'total_promotions_by_fbm') {
                total_promotions_fulfilled_by_merchant += parseFloat(value[i][1]);
              } else {
                total_promotions_fulfilled_by_amazon += parseFloat(value[i][1]);
              }
              total_promotions += parseFloat(value[i][1]);
            }
            break;
          }
          case 'total_other_finances_by_fbm':
          case 'total_other_finances_by_fba': {
            for (var i = 0; i < value.length; i++) {
              if (graph_total_other_finances[i]) {
                graph_total_other_finances[i] = [value[i][0], parseFloat(graph_total_other_finances[i][1]) + parseFloat(value[i][1])]
              } else {
                graph_total_other_finances.push([value[i][0], parseFloat(value[i][1])])
              }
              if (key === 'total_other_finances_by_fbm') {
                total_other_finances_fulfilled_by_merchant += parseFloat(value[i][1]);
              } else {
                total_other_finances_fulfilled_by_amazon += parseFloat(value[i][1]);
              }
              total_other_finances += parseFloat(value[i][1]);
            }
            break;
          }
          case 'total_gross_profit_by_fbm':
          case 'total_gross_profit_by_fba': {
            for (var i = 0; i < value.length; i++) {
              if (key === 'total_gross_profit_by_fbm') {
                total_gross_profit_fulfilled_by_merchant += parseFloat(value[i][1]);
              } else {
                total_gross_profit_fulfilled_by_amazon += parseFloat(value[i][1]);
              }
              total_gross_profit += parseFloat(value[i][1]);
            }
            break;
          }
          case 'total_net_profit_by_fbm':
          case 'total_net_profit_by_fba': {
            for (var i = 0; i < value.length; i++) {
              if (graph_total_net_profit[i]) {
                graph_total_net_profit[i] = [value[i][0], parseFloat(graph_total_net_profit[i][1]) + parseFloat(value[i][1])]
              } else {
                graph_total_net_profit.push([value[i][0], parseFloat(value[i][1])])
              }
              if (key === 'total_net_profit_by_fbm') {
                total_net_profit_fulfilled_by_merchant += parseFloat(value[i][1]);
              } else {
                total_net_profit_fulfilled_by_amazon += parseFloat(value[i][1]);
              }
              total_net_profit += parseFloat(value[i][1]);
            }
            break;
          }
          case 'total_units_sold_by_fbm':
          case 'total_units_sold_by_fba': {
            for (var i = 0; i < value.length; i++) {
              if (graph_total_units_sold[i]) {
                graph_total_units_sold[i] = [value[i][0], parseFloat(graph_total_units_sold[i][1]) + parseFloat(value[i][1])]
              } else {
                graph_total_units_sold.push([value[i][0], parseFloat(value[i][1])])
              }
              if (key === 'total_units_sold_by_fbm') {
                total_units_sold_fulfilled_by_merchant += parseFloat(value[i][1]);
              } else {
                total_units_sold_fulfilled_by_amazon += parseFloat(value[i][1]);
              }
              total_units_sold += parseFloat(value[i][1]);
            }
            break;
          }
        }
        
      })
    }
  const graph_data = {
    total_amazon_fee: graph_total_amazon_fee,
    total_orders: graph_total_orders,
    total_sale_cost_price: grap_total_sale_cost_price,
    total_taxes: graph_total_taxes,
    total_promotions: graph_total_promotions,
    total_other_finances: graph_total_other_finances,
    total_net_profit: graph_total_net_profit,
    total_units_sold: graph_total_units_sold
  }
  const aggregate_data = {
    total_amazon_fee,
    total_amazon_fee_fulfilled_by_merchant,
    total_amazon_fee_fulfilled_by_amazon,
    total_sale_amount,
    total_sale_amount_fulfilled_by_amazon,
    total_sale_amount_fulfilled_by_merchant,
    total_sale_cost_price,
    total_sale_cost_price_fulfilled_by_amazon,
    total_sale_cost_price_fulfilled_by_merchant,
    total_promotions,
    total_promotions_fulfilled_by_amazon,
    total_promotions_fulfilled_by_merchant,
    total_other_finances,
    total_other_finances_fulfilled_by_amazon,
    total_other_finances_fulfilled_by_merchant,
    total_gross_profit,
    total_gross_profit_fulfilled_by_amazon,
    total_gross_profit_fulfilled_by_merchant,
    total_net_profit,
    total_net_profit_fulfilled_by_amazon,
    total_net_profit_fulfilled_by_merchant,
    total_units_sold,
    total_units_sold_fulfilled_by_amazon,
    total_units_sold_fulfilled_by_merchant,
  }
  return { graph_data, aggregate_data }
}
const sales = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_VENDOR_NAMES_REQUEST_FOR_SALES': {
      return {
        ...state
      };
    }
    case 'GET_VENDOR_NAMES_SUCCESS_FOR_SALES': {
      return {
        ...state,
        vendors: [...action.payload]
      };
    }
    case 'GET_VENDOR_NAMES_FAILED_FOR_SALES': {
      return {
        ...state
      };
    }
    case 'GET_GRAPH_DATA_REQUEST': {
      return {
        ...state,
        fetchingForGraphData: true
      };
    }
    case 'GET_GRAPH_DATA_SUCCESS': {
      const { data } = action.payload
      const { graph_data, skus_without_cost } = data;
      const parsedData = calculateGraphData(graph_data);
      return {
        ...state,
        fetchingForGraphData: false,
        skus_without_cost,
        ...parsedData
      };
    }
    case 'GET_GRAPH_DATA_FAILED': {
      return {
        ...state,
        fetchingForGraphData: false
      };
    }
    case 'GET_EXPORT_SALES_REQUEST':
    case 'GET_SALES_REQUEST': {
      return {
        ...state,
        fetchingForGrid: true
      };
    }
    case 'GET_SALES_SUCCESS': {
      const {total_records, products} = action.payload;
      return {
        ...state,
        fetchingForGrid: false,
        total_records,
        products
      };
    }
    case 'GET_EXPORT_SALES_SUCCESS':
    case 'GET_EXPORT_SALES_FAILED':
    case 'GET_SALES_FAILED': {
      return {
        ...state,
        fetchingForGrid: false
      };
    }
    case 'UPDATE_PRODUCT_INFO_FAILED': {
      return {
        ...state,
        fetchingForGrid: false
      };
    }
    case 'SET_PAGINATION_SALES': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_FILTERS_SALES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_SALES': {
      return {
        ...state,
        ...action.payload
      };
    }

    default:
      return state;
  }
};

const salesReducer = combineReducers({ sales });

export default salesReducer;
