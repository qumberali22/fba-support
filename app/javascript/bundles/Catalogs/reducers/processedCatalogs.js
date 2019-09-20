import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  vendor_items: [],
  total: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  vendors: []
};

const processedCatalogs = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_PROCESSED_CATALOGS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_PROCESSED_CATALOGS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_PROCESSED_CATALOGS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_CATALOGS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_CATALOGS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_CATALOGS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_VENDOR_NAMES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_VENDOR_NAMES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        vendors: [...action.payload]
      };
    }
    case 'GET_VENDOR_NAMES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_CATALOGS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_FILE_NAME_FOR_DESCRIPTION': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_FILTERS_CATALOGS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_CATALOGS': {
      return {
        ...state,
        ...action.payload
      };
    }
    default:
      return state;
  }
};

export default processedCatalogs;
