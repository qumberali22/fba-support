import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  users: [],
  roles: []
};

const affiliate = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_USERS_FOR_ADMIN_DASHBOARD_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'SET_FILTERS_ADMIN':
    case 'GET_USERS_FOR_ADMIN_DASHBOARD_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetching: false
      };
    }
    case 'GET_USERS_FOR_ADMIN_DASHBOARD_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_ADMIN_USERS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'SET_SORT_OPTIONS_ADMIN_USERS': {
      return {
        ...state,
        ...action.payload
      };
    }
    default:
      return state;
  }
};

const affiliateReducer = combineReducers({
  affiliate
});

export default affiliateReducer;
