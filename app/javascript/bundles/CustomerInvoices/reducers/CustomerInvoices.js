import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  invoices: [],
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  users: []
};

const customerInvoices = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_PAGINATION_SALES': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_FILTERS_SALES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_SALES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_VENDOR_NAMES_REQUEST_FOR_CUSTOMERS': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_VENDOR_NAMES_SUCCESS_FOR_CUSTOMERS': {
      return {
        ...state,
        fetching: false,
        users: [...action.payload]
      };
    }
    case 'GET_VENDOR_NAMES_FAILED_FOR_CUSTOMERS': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

const customerInvoicesReducer = combineReducers({ customerInvoices });

export default customerInvoicesReducer;
