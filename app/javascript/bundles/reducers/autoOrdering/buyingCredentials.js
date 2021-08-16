const initialState = {
  fetching: false,
  pagination: {
    page_num: 1,
    per_page: 25
  },
  total: 0,
  credentials: []
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'FETCHING_BUYING_CREDENTIALS_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'FETCHING_BUYING_CREDENTIALS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_BUYING_CREDENTIALS_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'SET_CREDENTIALS_PAGE_NO': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_CREDENTIALS_PER_PAGE': {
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
