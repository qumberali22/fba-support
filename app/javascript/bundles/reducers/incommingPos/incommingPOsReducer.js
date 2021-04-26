import { combineReducers } from "redux";

const initialState = {
  fetching: false,
  fetchingStats: false,
  pagination: {
    page: 1,
    perPage: 25,
  },
  addresses: [],
  pending_po_indices: [],
  filters: [],
  total: 0,
};

const incommingPOs = (state = initialState, action) => {
  switch (action.type) {
    case "FETCHING_INCOMING_POS":
    case "MARKED_AS_RECEIVED_SUCCEED":
    case "MARKED_AS_RECEIVED_FAILED":
    case "HIDE_INCOMMING_PO_REQUEST": {
      return {
        ...state,
        fetching: true,
      };
    }
    case 'GET_RECEIVING_STATS_REQUEST': {
      return {
        ...state,
        fetchingStats: true
      }
    }
    case 'GET_RECEIVING_STATS_SUCCESS':
    case 'GET_RECEIVING_STATS_FAILED': {
      return {
        ...state,
        fetchingStats: false,
        ...action.payload
      }
    }
    case "GOT_ADDRESSES": {
      const { addresses, pending_po_indices, total } = action.payload.data;
      return {
        ...state,
        addresses,
        pending_po_indices,
        fetching: false,
        total
      };
    }
    case "SET_PAGE_NUMBER":
    case "SET_PAGE_SIZE": {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload,
        },
        fetching: false,
      };
    }
    case "SET_WAREHOUSE_ADMIN":
    case "SET_KEYWORD_FILTER":
    case "SET_FILTER": {
      return {
        ...state,
        ...action.payload,
        fetching: false,
      };
    }
    default: {
      return {
        ...state,
      };
    }
  }
};

const incommingPOsReducer = combineReducers({
  incommingPOs,
});

export default incommingPOsReducer;
