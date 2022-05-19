const initialState = {
  fetching: false,
  filters: [],
  pagination: {
    page_num: 1,
    per_page: 25
  },
  total: 0,
  fulfillments: [],
  shippingRates: {},
  ratesLoading: false,
  dimensions: {},
  strandedOrders: []
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'FETCHING_ORDERS_FULFILLMENT_REQUEST': {
      return {
        ...state,
        fulfillments: [],
        fetching: true
      };
    }
    case 'FETCHING_ORDERS_FULFILLMENT_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'FETCHING_ORDERS_FULFILLMENT_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'ADD_ORDERS_FULFILLMENT_FILTERS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'RESET_ORDERS_FULFILLMENT_FILTERS': {
      return {
        ...state,
        filters: []
      };
    }
    case 'SET_ORDERS_FULFILLMENT_PAGE_NO': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'SET_ORDERS_FULFILLMENT_PER_PAGE': {
      return {
        ...state,
        pagination: {
          page_num: 1,
          ...action.payload
        }
      };
    }
    case 'GENERATING_LABEL_REQUEST': {
      return {
        ...state,
        fetching: true,
        fulfillments: []
      };
    }
    case 'GENERATING_LABEL_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GENERATING_LABEL_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'UPDATING_ORDERS_FULFILLMENT_REQUEST': {
      return {
        ...state,
        fetching: true,
        fulfillments: []
      };
    }
    case 'UPDATING_ORDERS_FULFILLMENT_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'UPDATING_ORDERS_FULFILLMENT_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'VOIDING_LABEL_REQUEST': {
      return {
        ...state,
        fetching: true,
        fulfillments: []
      };
    }
    case 'VOIDING_LABE_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'VOIDING_LABE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'FETCHING_SHIPPING_RATE_REQUEST': {
      return {
        ...state,
        ratesLoading: true,
        shippingRates: {}
      };
    }
    case 'FETCHING_SHIPPING_RATE_SUCCESS': {
      return {
        ...state,
        ratesLoading: false,
        shippingRates: action.payload
      };
    }
    case 'FETCHING_SHIPPING_RATE_FAILED': {
      return {
        ...state,
        ratesLoading: false,
        shippingRates: {}
      };
    }
    case 'FETCHING_DIMENSIONS_REQUEST': {
      return {
        ...state,
        fetching: true,
        dimensions: {}
      };
    }
    case 'FETCHING_DIMENSIONS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        dimensions: action.payload.dimensions
      };
    }
    case 'FETCHING_DIMENSIONS_FAILED': {
      return {
        ...state,
        fetching: false,
        dimensions: {}
      };
    }
    case 'UPDATING_DIMENSIONS_REQUEST': {
      return {
        ...state
      };
    }
    case 'UPDATING_DIMENSIONS_SUCCESS': {
      return {
        ...state
      };
    }
    case 'UPDATING_DIMENSIONS_FAILED': {
      return {
        ...state
      };
    }
    case 'CLEAR_SHIPPING_RATES': {
      return {
        ...state,
        shippingRates: {}
      };
    }
    case 'MARK_AS_SHIPPED_REQUEST': {
      return {
        ...state
      };
    }
    case 'MARK_AS_SHIPPED_SUCCESS': {
      return {
        ...state
      };
    }
    case 'MARK_AS_SHIPPED_FAILED': {
      return {
        ...state
      };
    }
    case 'UPDATING_ORDER_ITEM_REQUEST': {
      return {
        ...state
      };
    }
    case 'UPDATING_ORDER_ITEM_SUCCESS': {
      return {
        ...state
      };
    }
    case 'UPDATING_ORDER_ITEM_FAILED': {
      return {
        ...state
      };
    }
    case 'MARKING_ORDERS_MISSIN_REQUEST': {
      return {
        ...state
      };
    }
    case 'MARKING_ORDERS_MISSIN_SUCCESS': {
      return {
        ...state
      };
    }
    case 'MARKING_ORDERS_MISSIN_FAILED': {
      return {
        ...state
      };
    }
    case 'MARKING_ORDERS_STRANDED_REQUEST': {
      return {
        ...state
      };
    }
    case 'MARKING_ORDERS_STRANDED_SUCCESS': {
      return {
        ...state
      };
    }
    case 'MARKING_ORDERS_STRANDED_FAILED': {
      return {
        ...state
      };
    }
    case 'FETCHING_STRANDED_ORDERS_REQUEST': {
      return {
        ...state,
        strandedOrders: [],
        fetching: true
      };
    }
    case 'FETCHING_STRANDED_ORDERS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'FETCHING_STRANDED_ORDERS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

export default reducer;
