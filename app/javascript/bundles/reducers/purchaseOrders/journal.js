
const initialState = {
  fetchJournals: false,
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
    default: {
      return state
    }
  }
}

export default journal;