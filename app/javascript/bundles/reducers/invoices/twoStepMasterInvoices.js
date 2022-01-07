
const initialState = {
  fetching: false,
  invoices: [],
  total_records: 0,
  users: [],
  filters: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  updatedInvoice: {}
};

const twoStepMasterInvoices = (state = initialState, action) => {
  switch (action.type) {
    case 'ADD_FILTERS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'RESET_FILTERS': {
      return {
        ...state,
        filters: []
      };
    }
    case 'GET_TWO_STEP_INVOICES_FOR_MASTER_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_TWO_STEP_INVOICES_FOR_MASTER_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_TWO_STEP_INVOICES_FOR_MASTER_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_TWO_STEP_INVOICE_USERS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_TWO_STEP_INVOICE_USERS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_TWO_STEP_INVOICE_USERS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    default:
      return state;
  }
};

export default twoStepMasterInvoices;
