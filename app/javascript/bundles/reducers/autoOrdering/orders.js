const initialState = {
  fetching: false,
  filters: [],
  pagination: {
    page_num: 1,
    per_page: 25
  },
  infoData: null,
  total: 0,
  orders: [],
  counts: {},
  shippingRates: {},
  ratesLoading: false,
  dimensions: {}
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'FETCHING_ORDERS_REQUEST': {
      return {
        ...state,
        orders: [],
        fetching: true
      }
    }
    case 'FETCHING_ORDERS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_ORDERS_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }

    case 'FETCHING_STATS_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'FETCHING_STATS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_STATS_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }

    case 'VERIFY_MATCH_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'VERIFY_MATCH_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'VERIFY_MATCH_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }

    case 'FETCHING_ORDER_ITEM_INFO_REQUEST': {
      return {
        ...state,
        infoData: null,
        fetching: true
      }
    }
    case 'FETCHING_ORDER_ITEM_INFO_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_ORDER_ITEM_INFO_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'FETCHING_TRACKING_INFO_REQUEST': {
      return {
        ...state,
        trackingInfoData: null,
        fetching: true
      }
    }
    case 'FETCHING_TRACKING_INFO_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_TRACKING_INFO_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'FETCHING_ORDER_ADDRESS_REQUEST': {
      return {
        ...state,
        orderAddressData: null,
        fetching: true
      }
    }
    case 'FETCHING_ORDER_ADDRESS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_ORDER_ADDRESS_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'ADD_TO_FILTERS': {
      return {
        ...state,
        ...action.payload
      }
    }
    case 'RESET_ORDERS_FILTERS' : {
      return {
        ...state,
        filters: []
      }
    }
    case 'SET_ORDERS_PAGE_NO': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_ORDERS_PER_PAGE': {
      return {
        ...state,
        pagination: {
          page_num: 1,
          ...action.payload
        }
      }
    }
    case 'UPDATING_ORDERS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'UPDATING_ORDERS_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'UPDATING_ORDERS_FAILED': {
      return {
        ...state,
        fetching: false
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
    case 'CLEAR_SHIPPING_RATES': {
      return {
        ...state,
        shippingRates: {}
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
    case 'GET_ITEM_COUNT_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_ITEM_COUNT_SUCCESS': {
      return {
        ...state
      };
    }
    case 'GET_ITEM_COUNT_FAILED': {
      return {
        ...state
      };
    }
    case 'GET_VACATION_STATUS_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_VACATION_STATUS_SUCCESS': {
      return {
        ...state
      };
    }
    case 'GET_VACATION_STATUS_FAILED': {
      return {
        ...state
      };
    }
    default:
      return state;
  }
};

export default reducer;
