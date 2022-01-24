const initialState = {
  fetchingForOrders: false,
  fetchingCombinedStats: false,
  orders: [],
  total_records: 0,
  combined_stats: {},
  pagination: {
    page_no: 1,
    per_page: 25,
  },
  filters: [],
};


const dropShipOrders = (state = initialState, action) => {
  switch (action.type) {
    case 'GETTING_ORDERS_REQUEST':
    case 'UPDATE_RETAILER_PURCHASE_COST_REQUEST':
    case 'UPDATE_ROW_STATUS__REQUEST': {
      return {
        ...state,
        fetchingForOrders: true
      }
    }
    case 'GETTING_ORDERS_SUCCESS':
    case 'UPDATE_RETAILER_PURCHASE_COST_SUCCESS':
    case 'UPDATE_RETAILER_PURCHASE_COST_FAILED': {
      return {
        ...state,
        ...action.payload,
        fetchingForOrders: false,
      }
    }
    case 'GETTING_ORDERS_FAILED':
    case 'UPDATE_ROW_STATUS_SUCCESS':
    case 'UPDATE_ROW_STATUS_FAILED': {
      return {
        ...state,
        fetchingForOrders: false
      }
    }
    case 'SET_ORDERS_PAGE_NO_PAGINATION':
    case 'SET_ORDERS_PER_PAGE_PAGINATION': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_FILTER_DROP_SHIPS': {
      return {
        ...state,
        ...action.payload
      }
    }
    case 'FETCH_COMBINED_STATS_REQUEST': {
      return {
        ...state,
        fetchingCombinedStats: true
      }
    }
    case 'FETCH_COMBINED_STATS_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetchingCombinedStats: false
      }
    }
    case 'FETCH_COMBINED_STATS_FAILED': {
      return {
        ...state,
        fetchingCombinedStats: false
      }
    }
    default: {
      return state;
    }
  }
}

export default dropShipOrders;