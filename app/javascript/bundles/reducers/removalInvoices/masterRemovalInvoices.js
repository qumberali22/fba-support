import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  removal_invoices: [],
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  updatedInvoice: {}
};

const removalInvoices = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_USERS_FOR_REMOVAL_INVOICES_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_USERS_FOR_REMOVAL_INVOICES_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_USERS_FOR_REMOVAL_INVOICES_FAILED': {
      return {
        ...state
      };
    }
    case 'SET_FILTERS_REMOVAL_INVOICES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_REMOVAL_INVOICES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'PAYMENT_REMOVAL_INVOICES_REQUEST':
    case 'APPROVE_REMOVAL_INVOICES_REQUEST':
    case 'GET_REMOVAL_INVOICES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'PAYMENT_REMOVAL_INVOICES_SUCCESS':
    case 'APPROVE_REMOVAL_INVOICES_SUCCESS': {
      const { removal_invoice } = action.payload;
      return {
        ...state,
        fetching: false,
        updatedInvoice: removal_invoice
      };
    }
    case 'GET_REMOVAL_INVOICES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'PAYMENT_REMOVAL_INVOICES_FAILED':
    case 'APPROVE_REMOVAL_INVOICES_FAILED':
    case 'GET_REMOVAL_INVOICES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CLEAR_UPDATED_ROW_FOR_REMOVAL_INVOICE': {
      return {
        ...state,
        updatedInvoice: {}
      };
    }
    case 'SET_PAGINATION_REMOVAL_INVOICES': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'CALCULATE_TOTAL_BALANCE_FOR_REMOVAL_INVOICES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CALCULATE_TOTAL_BALANCE_FOR_REMOVAL_INVOICES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        totalBalanceToCharge: action.payload
      };
    }
    case 'CALCULATE_TOTAL_BALANCE_FOR_REMOVAL_INVOICES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CONFIRM_PAYMENT_FOR_REMOVAL_INVOICES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CONFIRM_PAYMENT_FOR_REMOVAL_INVOICES_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CONFIRM_PAYMENT_FOR_REMOVAL_INVOICES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CLEAR_CHARGING_AMOUNT_FOR_REMOVAL_INVOICES': {
      return {
        ...state,
        totalBalanceToCharge: -1
      };
    }
    default:
      return state;
  }
};

const removalInvoicesReducer = combineReducers({ removalInvoices });

export default removalInvoicesReducer;
