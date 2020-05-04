
const initialState = {
  vendors: [],
  users: [],
  fetching: false,
  pendingPos: [],
  pending_PoIndex: {},
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const allOrders = (state = initialState, action) => {
  switch (action.type) {
    case "SET_FILTERS_PENDING_POS_DETAILS":
    case "SET_SORT_OPTIONS_PENDING_POS_DETAILS": {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_PENDING_POS_DETAILS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case "GET_PENDING_POS_DETAILS_SUCCESS": {
      const { pending_pos, pending_po_index, total_records } = action.payload;
      return {
        ...state,
        fetching: false,
        pendingPos: pending_pos,
        pending_PoIndex: pending_po_index,
        total_records
      };
    }
    case 'SET_PAGINATION_PENDING_POS_DETAILS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'GET_VENDORS_FOR_PENDING_POS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        vendors: [...action.payload]
      };
    }
    case 'GET_USERS_FOR_PENDING_POS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        users: [...action.payload]
      };
    }
    case 'GET_PENDING_POS_DETAILS_FAILED':
    case 'GET_VENDORS_FOR_PENDING_POS_FAILED':
    case 'GET_USERS_FOR_PENDING_POS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

export default allOrders;
