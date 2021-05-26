
const initialState = {
  fetchJournals: false,
  filters: [],
  pagination: {
    page_num: 1,
    per_page: 25,
  },
  total: 0,
  user_id: null,
  without_pagination: false
}


const journal = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_WITHOUT_PAGIANTION_TRUE': {
      return {
        ...state,
        without_pagination: true
      }
    }
    case 'SET_WITHOUT_PAGIANTION_FALSE': {
      return {
        ...state,
        without_pagination: false
      }
    }
    case 'FETCH_JOURNAL_REQUEST':
    case 'FETCH_USERS_LIST_REQUEST': {
      return {
        ...state,
        fetchJournals: true
      }
    }
    case 'SET_FILTERS_FOR_JOURNALS_PAGE':
    case 'FETCH_JOURNAL_SUCCESS':
    case 'FETCH_USERS_LIST_SUCCESS':
    case 'FETCH_USERS_LIST_FAILED': {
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
    case 'SET_USER_ID': {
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