import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  locationsItems: [],
  totalRecords: 0,
  filters: [],
  users: [],
  relist_sku: '',
  updatedLocationItem: {},
  locations: [],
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
    case 'GET_STAGING_INVENTORY_SUCCESS': {
      console.log('action payload ', action.payload);
      const { totalRecords, locations } = action.payload;
      return {
        ...state,
        locationsItems: locations,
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
