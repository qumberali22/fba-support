import { combineReducers } from 'redux';

const initialState = {
  loading: false,
  invoices: [],
  total: 0,
  pageNo: 1,
  pageSize: 25
};

const subscriptionInvoices = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_PAYMENT_INVOICE_REQUEST': {
      return {
        ...state,
        loading: true
      };
    }
    case 'GET_PAYMENT_INVOICE_SUCCESS': {
      return {
        ...state,
        loading: false,
        ...action.payload
      };
    }
    case 'GET_PAYMENT_INVOICE_FAILED': {
      return {
        ...state,
        loading: false
      };
    }
    case 'SET_INVOICE_PAGE_NUMBER': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_INVOICE_PAGE_SIZE': {
      return {
        ...state,
        ...action.payload
      };
    }
    default:
      return state;
  }
};

const subscriptionInvoicesReducer = combineReducers({
  subscriptionInvoices,
  current_user: (state = initialState) => state
});

export default subscriptionInvoicesReducer;
