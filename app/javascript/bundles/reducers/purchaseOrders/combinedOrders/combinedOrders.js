const initialState = {
  combinedOrders: [],
  users: [],
  fetching: false,
  fetchingUsers: false,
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
    case 'GET_USERS_COMBINED_ORDERS_REQUEST': {
      return {
        ...state,
        fetchingUsers: true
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
