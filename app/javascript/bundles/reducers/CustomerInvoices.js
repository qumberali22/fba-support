import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  invoices: [],
  total_records: 0,
  filters: [],
  totalBalanceToCharge: -1,
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  updatedInvoice: {},
  users: []
};

const customerInvoices = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_USERS_FOR_CUSTOMER_INVOICES_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_USERS_FOR_CUSTOMER_INVOICES_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_USERS_FOR_CUSTOMER_INVOICES_FAILED': {
      return {
        ...state
      };
    }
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
    case 'UPDATE_INVOICE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'UPDATE_INVOICE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        updatedInvoice: action.payload
      };
    }
    case 'UPDATE_INVOICE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CLEAR_UPDATED_ROW_FOR_INVOICE': {
      return {
        ...state,
        updatedInvoice: {}
      }
    }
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
    case 'DOWNLOAD_INVOICE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CALCULATE_TOTAL_BALANCE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CALCULATE_TOTAL_BALANCE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        totalBalanceToCharge: action.payload
      };
    }
    case 'CALCULATE_TOTAL_BALANCE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CONFIRM_PAYMENT_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CONFIRM_PAYMENT_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CONFIRM_PAYMENT_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CLEAR_CHARGING_AMOUNT': {
      return {
        ...state,
        totalBalanceToCharge: -1
      };
    }
    case 'DOWNLOAD_INVOICE_SUCCESS':
    case 'DOWNLOAD_INVOICE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

const customerInvoicesReducer = combineReducers({ customerInvoices, current_user_role: (state = initialState) => state, current_user_id: (state = initialState) => state });

export default customerInvoicesReducer;
