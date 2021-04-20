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

    default:
      return state;
  }
};

export default reducer;
