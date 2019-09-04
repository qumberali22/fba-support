import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  items: [],
  total: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  vendors: []
};

const catalogJobs = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_CATALOG_JOBS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_CATALOG_JOBS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_CATALOG_JOBS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_CATALOG_JOBS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_FILTERS_CATALOG_JOBS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_CATALOG_JOBS': {
      return {
        ...state,
        ...action.payload
      };
    }
    default:
      return state;
  }
};

const catalogJobReducer = combineReducers({ catalogJobs });

export default catalogJobReducer;
