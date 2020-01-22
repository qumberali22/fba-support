import { combineReducers } from 'redux';

const initialState = {
  loading: false,
  vendors: [],
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
};

const vendors = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_VENDORS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_VENDORS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_VENDORS_SUCCESS': {
      const { items, total } = action.payload;
      return {
        ...state,
        fetching: false,
        fba_removal_shipments: items,
        total_records: total
      };
    }
    case 'SET_PAGINATION_VENDORS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_FILTERS_VENDORS': {
      return {
        ...state,
        ...action.payload
      };
    }
    default:
      return state;
  }
};

const vendorsReducer = combineReducers({ vendors });

export default vendorsReducer;
