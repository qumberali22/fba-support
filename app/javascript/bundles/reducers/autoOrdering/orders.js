const initialState = {
  fetching: false,
  filters: [],
  pagination: {
    page_num: 1,
    per_page: 25
  },
  total: 0,
  orders: []
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'FETCHING_ORDERS_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'FETCHING_ORDERS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_ORDERS_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }

    case 'FETCHING_STATS_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'FETCHING_STATS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_STATS_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }

    case 'ADD_TO_FILTERS': {
      return {
        ...state,
        ...action.payload
      }
    }
    case 'RESET_FILTERS' : {
      return {
        ...state,
        filters: []
      }
    }
    case 'SET_ORDERS_PAGE_NO': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_ORDERS_PER_PAGE': {
      return {
        ...state,
        pagination: {
          page_num: 1,
          ...action.payload
        }
      }
    }
    default:
      return state;
  }
};

export default reducer;
