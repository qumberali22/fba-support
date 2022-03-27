const initialState = {
  fetchingForOrders: false,
  orders: [],
  total_records: 0,
  combined_stats: {},
  pagination: {
    page_no: 1,
    per_page: 25,
  },
  filters: [],
  setting: null
};


const dropShipOrders = (state = initialState, action) => {
  switch (action.type) {
    case 'GETTING_ORDERS_REQUEST': {
      return {
        ...state,
        fetchingForOrders: true,
        orders: []
      }
    }
    case 'GETTING_ORDERS_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetchingForOrders: false,
      }
    }
    case 'GETTING_ORDERS_FAILED': {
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
    case 'SET_FILTER_FOR_DROP_SHIP_ORDERS': {
      return {
        ...state,
        ...action.payload
      }
    }
    case 'UPDATING_DROP_SHIP_ORDER_ITEM_REQUEST': {
      return {
        ...state
      };
    }
    case 'UPDATING_DROP_SHIP_ORDER_ITEM_SUCCESS': {
      return {
        ...state
      };
    }
    case 'UPDATING_DROP_SHIP_ORDER_ITEM_FAILED': {
      return {
        ...state
      };
    }
    case 'FETCHING_SUPPLIER_SETTING_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'FETCHING_SUPPLIER_SETTING_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_SUPPLIER_SETTING_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'ORDER_COMPLETE_REQUEST': {
      return {
        ...state
      };
    }
    case 'ORDER_COMPLETE_SUCCESS': {
      return {
        ...state
      };
    }
    case 'ORDER_COMPLETE_FAILED': {
      return {
        ...state
      };
    }
    default: {
      return state;
    }
  }
}

export default dropShipOrders;