
const initialState = {
  fetching: false,
  purchaseOrders: [],
  total_records: 0,
  vendors: [],
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const purchaseOrderDetails = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_FILTERS_PURCHASE_ORDER_DETAILS':
    case 'SET_SORT_OPTIONS_PURCHASE_ORDER_DETAILS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_PURCHASE_ORDER_DETAILS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CLEAR_PURCHASE_ORDERS_DETAILS_STATE': {
      return {
        ...initialState
      };
    }
    case 'GET_PURCHASE_ORDER_DETAILS_SUCCESS': {
      const { total_records, pending_po_indices } = action.payload;
      return {
        ...state,
        fetching: false,
        total_records,
        purchaseOrders: pending_po_indices
      };
    }
    case 'SET_PAGINATION_PURCHASE_ORDER_DETAILS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'GET_PURCHASE_ORDER_DETAILS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

export default purchaseOrderDetails;
