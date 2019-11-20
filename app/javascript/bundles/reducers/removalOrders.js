import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  updatedRemovalOrder: {},
  fba_removal_orders: [],
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const removal_orders = (state = initialState, action) => {
  switch (action.type) {
    case 'SAVE_RELISTING_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'SAVE_RELISTING_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'SAVE_RELISTING_SUCCESS': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'CLEAR_UPDATED_ROW_FOR_INVOICE': {
      return {
        ...state,
        updatedRemovalOrder: {}
      }
    }
    case 'GET_REMOVAL_ORDERS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_REMOVAL_ORDERS_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetching: false
      };
    }
    case 'GET_REMOVAL_ORDERS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'UPDATE_REMOVAL_ORDER_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'UPDATE_REMOVAL_ORDER_SUCCESS': {
      return {
        ...state,
        fetching: false,
        updatedRemovalOrder: action.payload
      };
    }
    case 'UPDATE_REMOVAL_ORDER_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_REMOVAL_ORDERS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_FILTERS_REMOVAL_ORDERS': {
      return {
        ...state,
        ...action.payload
      };
    }
    default:
      return state;
  }
};

const removalOrdersReducer = combineReducers({ removal_orders });

export default removalOrdersReducer;
