const initialState = {
  fetching: false,
  pagination: {
    page_num: 1,
    per_page: 25
  },
  total: 0,
  cards: [],
  addresses: []
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'FETCHING_CREDIT_CARD_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'FETCHING_CREDIT_CARD_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_CREDIT_CARD_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'FETCHING_ADDRESS_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'FETCHING_ADDRESS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_ADDRESS_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'SET_CREDIT_CARD_PAGE_NO': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_CREDIT_CARD_PER_PAGE': {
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
