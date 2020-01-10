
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

const pendingPoIndices = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_SORT_OPTIONS_PENDING_PO_INDICES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_PENDING_PO_INDICES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_PENDING_PO_INDICES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_PENDING_PO_INDICES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_PENDING_PO_INDICES': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'DOWNLOAD_PURCHASE_ORDER_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'DOWNLOAD_PURCHASE_ORDER_SUCCESS':
    case 'DOWNLOAD_PURCHASE_ORDER_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

export default pendingPoIndices;
