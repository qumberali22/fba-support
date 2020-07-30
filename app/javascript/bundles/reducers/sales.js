import { combineReducers } from 'redux';

const initialState = {
  fetchingForGrid: false,
  fetchingForGraphData: false,
  products: [],
  vendors: [],
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  aggregate_data: {},
  graph_data: {}
};

const sales = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_VENDOR_NAMES_REQUEST_FOR_SALES': {
      return {
        ...state
      };
    }
    case 'GET_VENDOR_NAMES_SUCCESS_FOR_SALES': {
      return {
        ...state,
        vendors: [...action.payload]
      };
    }
    case 'GET_VENDOR_NAMES_FAILED_FOR_SALES': {
      return {
        ...state
      };
    }
    case 'GET_GRAPH_DATA_REQUEST': {
      return {
        ...state,
        fetchingForGraphData: true
      };
    }
    case 'GET_GRAPH_DATA_SUCCESS': {
      const { data } = action.payload
      const { graph_data, aggregate_data } = data;
      
      return {
        ...state,
        fetchingForGraphData: false,
        graph_data,
        aggregate_data
      };
    }
    case 'GET_GRAPH_DATA_FAILED': {
      return {
        ...state,
        fetchingForGraphData: false
      };
    }
    case 'GET_EXPORT_SALES_REQUEST':
    case 'GET_SALES_REQUEST': {
      return {
        ...state,
        fetchingForGrid: true
      };
    }
    case 'GET_EXPORT_SALES_SUCCESS':
    case 'GET_SALES_SUCCESS': {
      const {total_records, products} = action.payload;
      return {
        ...state,
        fetchingForGrid: false,
        total_records,
        products
      };
    }
    case 'GET_EXPORT_SALES_FAILED':
    case 'GET_SALES_FAILED': {
      return {
        ...state,
        fetchingForGrid: false
      };
    }
    case 'UPDATE_PRODUCT_INFO_FAILED': {
      return {
        ...state,
        fetchingForGrid: false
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
