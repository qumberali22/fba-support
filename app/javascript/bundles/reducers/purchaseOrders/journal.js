
const initialState = {
  fetchJournals: false,
  filters: [],
  pagination: {
    page: 1,
    per_page: 25,
  },
  total: 0
}


const journal = (state = initialState, action) => {
  switch (action.type) {
    case 'FETCH_JOURNAL_REQUEST': {
      return {
        ...state
      }
    }
    case 'SET_FILTERS_FOR_JOURNALS_PAGE': {
      return {
        ...state,
        ...action.payload
      }
    }
    default: {
      return state
    }
  }
}

export default journal;