
const initialState = {
  fetching: false,
  invoices: [],
  total_records: 0,
  filters: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  updatedInvoice: {}
};

const twoStepInvoices = (state = initialState, action) => {
  switch (action.type) {
    case 'ADD_TWO_STEP_INVOICES_FILTERS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'RESET_TWO_STEP_INVOICES_FILTERS': {
      return {
        ...state,
        filters: []
      };
    }
    case 'GET_TWO_STEP_INVOICES_FOR_USER_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_TWO_STEP_INVOICES_FOR_USER_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_TWO_STEP_INVOICES_FOR_USER_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_TWO_STEP_INVOICES': {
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

export default twoStepInvoices;
