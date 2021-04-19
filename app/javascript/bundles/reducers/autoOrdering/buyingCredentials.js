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

    default:
      return state;
  }
};

export default reducer;
