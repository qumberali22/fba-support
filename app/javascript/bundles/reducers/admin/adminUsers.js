import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  total_records: 0,
  fetchingForAffiliateFilter: false,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  users: [],
  allUsers: []
};

const adminUsers = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_REQUEST': {
      return {
        ...state,
        fetchingForAffiliateFilter: true
      };
    }
    case 'GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetchingForAffiliateFilter: false
      };
    }
    case 'GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_FAILED': {
      return {
        ...state,
        fetchingForAffiliateFilter: false
      };
    }
    case 'GET_USERS_FOR_ADMIN_DASHBOARD_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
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

const adminUsersReducer = combineReducers({
  adminUsers,
  currentUser: (state = initialState) => state
});

export default adminUsersReducer;
