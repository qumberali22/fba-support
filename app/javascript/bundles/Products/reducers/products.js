import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  items: [],
  total: 0,
  filters: [],
  sortOptions: {},
  selectedItems: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  net_total: 0,
  margin: 0,
  cogs: 0
};

const products = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_PRODUCTS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_PRODUCTS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_PRODUCTS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_PRODUCTS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_FILTERS_PRODUCTS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_PRODUCTS': {
      return {
        ...state,
        ...action.payload
      };
    }

    default:
      return state;
  }
};

const productsReducer = combineReducers({ products });

export default productsReducer;
