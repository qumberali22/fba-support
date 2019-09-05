import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  vendors: [],
  fetchingGraphData: false,
  products: [],
  total: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  vendor_items: [],
  aggregate_data: {},
  graph_data: {}
};

const sales = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_GRAPH_DATA_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_GRAPH_DATA_SUCCESS': {
      const { data } = action.payload
      const { graph_data, aggregate_data } = data;
      
      return {
        ...state,
        fetching: false,
        graph_data,
        aggregate_data
      };
    }
    case 'GET_GRAPH_DATA_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_SALES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_SALES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_SALES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'UPDATE_PRODUCT_INFO_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_SALES': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_FILTERS_SALES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_SALES': {
      return {
        ...state,
        ...action.payload
      };
    }

    default:
      return state;
  }
};

const salesReducer = combineReducers({ sales });

export default salesReducer;
