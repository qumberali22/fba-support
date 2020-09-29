const initialState = {
  combinedOrders: [],
  users: [],
  fetching: false,
  fetchingUsers: false,
  fetchingPendingPoIndices: false,
  fetchingForAttachingPo: false,
  total_records: 0,
  filters: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const combinedOrders = (state = initialState, action) => {
  switch (action.type) {
    case 'ATTACH_MULTIPLE_POS_REQUEST': {
      return {
        ...state,
        fetchingForAttachingPo: true
      };
    }
    case 'ATTACH_MULTIPLE_POS_SUCCESS':
    case 'ATTACH_MULTIPLE_POS_FAILED': {
      return {
        ...state,
        fetchingForAttachingPo: false
      };
    }
    case 'GET_STATS_BY_ORDER_ID_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_STATS_BY_ORDER_ID_SUCCESS': {
      const { records } = action.payload;
      return {
        ...state,
        pendingPoStats: records
      };
    }
    case 'GET_STATS_BY_ORDER_ID_FAILED': {
      return {
        ...state,
        pendingPoStats: []
      };
    }
    case 'GET_USERS_COMBINED_ORDERS_REQUEST': {
      return {
        ...state,
        fetchingUsers: true
      };
    }
    case 'UPDATE_DISTRO_COST_REQUEST':
    case 'GET_COMBINED_ORDERS_PENDING_PO_INDICES_REQUEST': {
      return {
        ...state,
        fetchingPendingPoIndices: true
      };
    }
    case 'GET_COMBINED_ORDERS_PENDING_PO_INDICES_SUCCESS':
    case 'UPDATE_DISTRO_COST_SUCCESS':
    case 'UPDATE_DISTRO_COST_FAILED':
    case 'GET_COMBINED_ORDERS_PENDING_PO_INDICES_FAILED': {
      return {
        ...state,
        fetchingPendingPoIndices: false
      };
    }
    case 'GET_USERS_COMBINED_ORDERS_FAILED': {
      return {
        ...state,
        fetchingUsers: false
      };
    }
    case 'GET_USERS_COMBINED_ORDERS_SUCCESS': {
      const { users } = action.payload;
      return {
        ...state,
        fetchingUsers: false,
        users: users || []
      };
    }
    case 'EXPORT_DATA_AS_XLSX_REQUEST':
    case 'GET_COMBINED_ORDERS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_COMBINED_ORDERS_SUCCESS': {
      const { records, total_records } = action.payload;
      return {
        ...state,
        fetching: false,
        combinedOrders: records,
        total_records
      };
    }
    case 'EXPORT_DATA_AS_XLSX_SUCCESS':
    case 'EXPORT_DATA_AS_XLSX_FAILED':
    case 'GET_COMBINED_ORDERS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_FILTERS_FOR_COMBINED_ORDERS': {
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
