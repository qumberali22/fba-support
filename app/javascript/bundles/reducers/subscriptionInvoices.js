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
    case 'SUBSCRIPTION_INVOICES_GET_PAYMENT_INVOICE_REQUEST': {
      return {
        ...state,
        loading: true
      };
    }
    case 'SUBSCRIPTION_INVOICES_GET_PAYMENT_INVOICE_SUCCESS': {
      return {
        ...state,
        loading: false,
        ...action.payload
      };
    }
    case 'SUBSCRIPTION_INVOICES_GET_PAYMENT_INVOICE_FAILED': {
      return {
        ...state,
        loading: false
      };
    }
    case 'SUBSCRIPTION_INVOICES_SET_INVOICE_PAGE_NUMBER': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SUBSCRIPTION_INVOICES_SET_INVOICE_PAGE_SIZE': {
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
