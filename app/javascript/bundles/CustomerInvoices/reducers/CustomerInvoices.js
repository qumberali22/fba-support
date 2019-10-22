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
    case 'GET_CUSTOMER_INVOICES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_CUSTOMER_INVOICES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_CUSTOMER_INVOICES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_CUSTOMER_INVOICES': {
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

const customerInvoicesReducer = combineReducers({ customerInvoices });

export default customerInvoicesReducer;
