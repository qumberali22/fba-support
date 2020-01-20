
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

const simplePurchaseOrders = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_FILTERS_SIMPLE_PURCHASE_ORDERS':
    case 'SET_SORT_OPTIONS_SIMPLE_PURCHASE_ORDERS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_VENDORS_FOR_SIMPLE_PURCHASE_ORDERS_REQUEST':
    case 'GET_SIMPLE_PURCHASE_ORDERS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_SIMPLE_PURCHASE_ORDERS_SUCCESS': {
      const { total_records, pending_po_indices } = action.payload;
      return {
        ...state,
        fetching: false,
        total_records,
        purchaseOrders: pending_po_indices
      };
    }
    case 'SET_PAGINATION_SIMPLE_PURCHASE_ORDERS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'GET_SIMPLE_PURCHASE_ORDERS_FAILED':
    case 'GET_VENDORS_FOR_SIMPLE_PURCHASE_ORDERS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_VENDORS_FOR_SIMPLE_PURCHASE_ORDERS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        vendors: [...action.payload]
      };
    }
    default:
      return state;
  }
};

export default simplePurchaseOrders;
