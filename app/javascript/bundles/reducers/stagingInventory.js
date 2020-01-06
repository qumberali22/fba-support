import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  inventories: [],
  totalRecords: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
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
      const { totalRecords, inventories } = action.payload;
      return {
        ...state,
        inventories,
        totalRecords,
        fetching: false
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
    default:
      return state;
  }
};

const stagingInventoryReducer = combineReducers({ stagingInventory });

export default stagingInventoryReducer;
