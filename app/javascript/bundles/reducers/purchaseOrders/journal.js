
const initialState = {
  fetchJournals: false,
  filters: [],
  pagination: {
    page_num: 1,
    per_page: 25,
  },
  total: 0,
  user_id: null,
}


const journal = (state = initialState, action) => {
  switch (action.type) {
    case 'FETCH_JOURNAL_REQUEST': {
      return {
        ...state,
        fetchJournals: true
      }
    }
    case 'SET_FILTERS_FOR_JOURNALS_PAGE':
    case 'FETCH_JOURNAL_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetchJournals: false
      }
    }
    case 'SET_PAGE_NUMBER':
    case 'SET_PER_PAGE': {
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
}

export default journal;