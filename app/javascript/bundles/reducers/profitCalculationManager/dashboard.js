import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  skus: [],
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const profitCalculationManager = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_FILTERS_CUSTOMER_INVOICES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_CUSTOMER_INVOICES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_SKUS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_SKUS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        skus: action.payload
      };
    }
    case 'GET_SKUS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

const profitCalculationManagerReducer = combineReducers({ profitCalculationManager });

export default profitCalculationManagerReducer;
