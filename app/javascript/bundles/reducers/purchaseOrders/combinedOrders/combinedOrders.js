const initialState = {
  combinedOrders: [],
  fetching: false,
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const combinedOrders = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_COMBINED_ORDERS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_COMBINED_ORDERS_SUCCESS': {
      const { pending_pos, pending_po_index, total_records } = action.payload;
      return {
        ...state,
        fetching: false,
        combinedOrders: pending_pos,
        total_records
      };
    }
    case 'GET_COMBINED_ORDERS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_FILTERS_FOR_COMBINED_ORDERS':
    case 'SET_SORT_OPTIONS_FOR_COMBINED_ORDERS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_PAGINATION_COMBINED_ORDERS': {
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

export default combinedOrders;
