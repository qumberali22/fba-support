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
  roles: [],
  affiliate_managers: []
};

const adminUsers = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_CSV_FILE_REQUEST':
    case 'ADD_AFFILIATE_USER':
    case 'REMOVE_FROM_AFFILIATE_MANAGER_REQUEST':
    case 'GET_ADMIN_USERS_FOR_ADMIN_DASHBOARD_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'REMOVE_FROM_AFFILIATE_MANAGER_FAILED':
    case 'REMOVE_FROM_AFFILIATE_MANAGER_SUCCESS':
    case 'GET_CSV_FILE_FAILED':
    case 'GET_CSV_FILE_SUCCESS':
    case 'ADD_AFFILIATE_FAILED':
    case 'ADD_AFFILIATE_SUCCESS':
    case 'SET_FILTERS_FOR_ADMIN_USERS':
    case 'GET_ADMIN_USERS_FOR_ADMIN_DASHBOARD_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetching: false
      };
    }
    case 'GET_ADMIN_USERS_FOR_ADMIN_DASHBOARD_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_FOR_ADMIN_USERS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'SET_SORT_OPTIONS_FOR_ADMIN_USERS': {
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
