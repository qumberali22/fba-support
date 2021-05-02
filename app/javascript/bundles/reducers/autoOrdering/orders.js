const initialState = {
  fetching: false,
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

    default:
      return state;
  }
};

export default reducer;
