
const initialState = {
  fetching: false,
  pagination: {
    page_num: 1,
    per_page: 25
  },
  total: 0,
}



const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'MAKE_FETCHING_TRUE': {
      return {
        ...state,
      }
    }
    case 'SET_PAGE_SIZE': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_PAGE_NUMBER': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    default: {
      return state
    }
  }
};

export default reducer;