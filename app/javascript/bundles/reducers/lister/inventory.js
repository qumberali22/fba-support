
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
    default: {
      return state
    }
  }
};

export default reducer;