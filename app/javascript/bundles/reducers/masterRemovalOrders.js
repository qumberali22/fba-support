import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  fba_removal_orders: [],
  users: [],
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const masterRemovalOrders = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_USERS_FOR_MASTER_REMOVAL_ORDERS_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_USERS_FOR_MASTER_REMOVAL_ORDERS_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_USERS_FOR_MASTER_REMOVAL_ORDERS_FAILED': {
      return {
        ...state
      };
    }
    case 'GET_MASTER_REMOVAL_ORDERS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_MASTER_REMOVAL_ORDERS_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetching: false
      };
    }
    case 'GET_MASTER_REMOVAL_ORDERS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_FILTERS_MASTER_REMOVAL_ORDERS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_PAGINATION_MASTER_REMOVAL_ORDERS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    default:
      return state;
  }
};

const masterRemovalOrdersReducer = combineReducers({ masterRemovalOrders });

export default masterRemovalOrdersReducer;
