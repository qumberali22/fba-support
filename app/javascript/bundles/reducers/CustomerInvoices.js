import { combineReducers } from 'redux';
import affiliateAccountSettings from './affiliateAccountSettings';

const initialState = {
  fetching: false,
  fetchingAggregateStats: false,
  invoices: [],
  cities: [],
  total_records: 0,
  filters: [],
  totalBalanceToCharge: -1,
  current_default_source_bank: null,
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  updatedInvoice: {},
  users: [],
  invoiceStats: {
    fetching: false,
    stats: {}
  },
  aggregated_record: {
    credit_card_surcharge_records: 0.00,
    credit_records: 0.00,
    pallet_cost_records: 0.00,
    prep_total_records: 0.00,
    product_total_records: 0.00,
    shipped_cost_records: 0.00,
    tax_records: 0.00,
    total_invoices_records: 0.00
  }
};

const customerInvoices = (state = initialState, action) => {
  switch (action.type) {
    case 'CALCULATE_TOTAL_BALANCE_REQUEST':
    case 'CUSTOMER_INVOICES_APPROVE_INVOICE_REQUEST':
    case 'CUSTOMER_INVOICES_UNAPPROVE_INVOICE_REQUEST':
    case 'GET_USERS_FOR_CUSTOMER_INVOICES_REQUEST':
    case 'SET_UPDATE_DATE_REQUEST':
    case 'GET_EXPORT_CUSTOMER_INVOICES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_AGGREGATE_RECORD_REQUEST': {
      return {
        ...state,
        fetchingAggregateStats: true
      }
    }
    case 'GET_AGGREGATE_RECORD_SUCCESS':
    case 'GET_AGGREGATE_RECORD_FAILED': {
      return {
        ...state,
        ...action.payload,
        fetchingAggregateStats: false
      }
    }
    case 'CALCULATE_TOTAL_BALANCE_SUCCESS':
    case 'GET_USERS_FOR_CUSTOMER_INVOICES_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetching: false
      };
    }
    case 'GET_USERS_FOR_CUSTOMER_INVOICES_FAILED': {
      return {
        ...state
      };
    }
    case 'GET_CITY_NAMES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_CITY_NAMES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        cities: [...action.payload]
      };
    }
    case 'GET_CITY_NAMES_FAILED':
    case 'SET_UPDATE_DATE_SUCCESS':
    case 'GET_EXPORT_CUSTOMER_INVOICES_REQUEST_SUCCESS':
    case 'GET_EXPORT_CUSTOMER_INVOICES_REQUEST_FAILED': {
      return {
        ...state,
        fetching: false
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
    case 'CONFIRM_PAYMENT_REQUEST':
    case 'CUSTOMER_INVOICES_UPDATE_INVOICE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CONFIRM_PAYMENT_SUCCESS':
    case 'CONFIRM_PAYMENT_FAILED':
    case 'CUSTOMER_INVOICES_UPDATE_INVOICE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        updatedInvoice: action.payload
      };
    }
    case 'CALCULATE_TOTAL_BALANCE_FAILED':
    case 'CUSTOMER_INVOICES_UPDATE_INVOICE_FAILED': {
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
    case 'CUSTOMER_INVOICES_APPROVE_INVOICE_SUCCESS':
    case 'CUSTOMER_INVOICES_APPROVE_INVOICE_FAILED':
    case 'CUSTOMER_INVOICES_UNAPPROVE_INVOICE_FAILED':
    case 'CUSTOMER_INVOICES_UNAPPROVE_INVOICE_SUCCESS':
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
    case 'CUSTOMER_INVOICES_DOWNLOAD_INVOICE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CUSTOMER_INVOICES_DOWNLOAD_INVOICE_SUCCESS':
    case 'CUSTOMER_INVOICES_DOWNLOAD_INVOICE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CLEAR_CHARGING_AMOUNT': {
      return {
        ...state,
        totalBalanceToCharge: -1,
        current_default_source_bank: null
      };
    }
    case 'GET_SHIPMENT_INVOICES_STATS_REQUEST': {
      return {
        ...state,
        invoiceStats: {
          ...state.invoiceStats,
          fetching: true
        }
      };
    }
    case 'GET_SHIPMENT_INVOICES_STATS_FAILED':
    case 'GET_SHIPMENT_INVOICES_STATS_SUCCESS': {
      return {
        ...state,
        invoiceStats: {
          ...state.invoiceStats,
          ...action.payload,
          fetching: false
        }
      };
    }
    default:
      return state;
  }
};

const customerInvoicesReducer = combineReducers({ customerInvoices, affiliateAccountSettings, current_user_role: (state = initialState) => state, current_user_id: (state = initialState) => state, pdf_image_url: (state = initialState) => state });

export default customerInvoicesReducer;
