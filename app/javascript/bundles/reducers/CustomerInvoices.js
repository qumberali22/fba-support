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
  updatedInvoice: {},
  users: [],
  removal_shipment: {},
  fetched: 'no'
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
    case 'GET_FBA_REMOVAL_SHIPMENT_1_REQUEST': {
      return {
        ...state,
        fetching: true,
        fetched: 'no'
      }
    }
    case 'GET_FBA_REMOVAL_SHIPMENT_1_SUCCESS': {
      if (action.payload) {
        return {
          ...state,
          fetching: false,
          fetched: 'success',
          removal_shipment: action.payload
        }
      }

      return {
        ...state,
        fetching: false,
        fetched: 'error'
      }
    }
    case 'DOWNLOAD_INVOICE_REQUEST': {
      return {
        ...state,
        fetching: true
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

const customerInvoicesReducer = combineReducers({ customerInvoices, current_user_role: (state = initialState) => state });

export default customerInvoicesReducer;
