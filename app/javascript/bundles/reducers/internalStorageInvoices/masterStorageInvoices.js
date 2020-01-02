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

const masterStorageInvoices = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_USERS_FOR_MASTER_STORAGE_INVOICES_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_USERS_FOR_MASTER_STORAGE_INVOICES_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_USERS_FOR_MASTER_STORAGE_INVOICES_FAILED': {
      return {
        ...state
      };
    }
    case 'SET_FILTERS_MASTER_STORAGE_INVOICES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_MASTER_STORAGE_INVOICES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'UPDATE_STORAGE_INVOICE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'UPDATE_STORAGE_INVOICE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        updatedInvoice: action.payload
      };
    }
    case 'UPDATE_STORAGE_INVOICE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CLEAR_UPDATED_ROW_FOR_MASTER_STORAGE_INVOICE': {
      return {
        ...state,
        updatedInvoice: {}
      };
    }
    case 'GET_MASTER_STORAGE_INVOICES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_MASTER_STORAGE_INVOICES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_MASTER_STORAGE_INVOICES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_MASTER_STORAGE_INVOICES': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'DOWNLOAD_MASTER_STORAGE_INVOICE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CALCULATE_TOTAL_BALANCE_FOR_STORAGE_INVOICE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CALCULATE_TOTAL_BALANCE_FOR_STORAGE_INVOICE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        totalBalanceToCharge: action.payload
      };
    }
    case 'CALCULATE_TOTAL_BALANCE_FOR_STORAGE_INVOICE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CONFIRM_PAYMENT_FOR_MASTER_STORAGE_INVOICE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CONFIRM_PAYMENT_FOR_MASTER_STORAGE_INVOICE_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CONFIRM_PAYMENT_FOR_MASTER_STORAGE_INVOICE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CLEAR_CHARGING_AMOUNT_FOR_MASTER_STORAGE': {
      return {
        ...state,
        totalBalanceToCharge: -1
      };
    }
    case 'DOWNLOAD_MASTER_STORAGE_INVOICE_SUCCESS':
    case 'DOWNLOAD_MASTER_STORAGE_INVOICE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

export default masterStorageInvoices;
