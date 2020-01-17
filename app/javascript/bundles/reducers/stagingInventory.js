import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  workOrders: [],
  total: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  users: []
};

const stagingInventory = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_STAGING_INVENTORY_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'SET_FILTERS_STAGING_INVENTORY': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_STAGING_INVENTORY_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_STAGING_INVENTORY_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_SORT_OPTIONS_STAGING_INVENTORY': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_PAGINATION_STAGING_INVENTORY': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'GET_FILTER_USERS_FOR_WORK_ORDER_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_FILTER_USERS_FOR_WORK_ORDER_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_FILTER_USERS_FOR_WORK_ORDER_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

const stagingInventoryReducer = combineReducers({ stagingInventory });

export default stagingInventoryReducer;
