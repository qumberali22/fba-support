import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  isViewing: false,
  isEditing: false,
  strategies: [],
  filters: [],
  sortOptions: {},
  selectedItems: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const reprice = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_IS_VIEWING_FLAG': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_EDIT_STRATEGY': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_PAGINATION_STRATEGIES': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'SET_SELECTED_ITEMS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_STRATEGY_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_STRATEGY_SUCCESS': {
      // const {total_records, products} = action.payload;
      return {
        ...state,
        fetching: false
        // total_records,
        // products
      };
    }
    case 'GET_STRATEGY_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'ADD_STRATEGY_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'ADD_STRATEGIES_SUCCESS': {
      const { strategy } = action.payload;
      const { strategies } = state;
      strategies.push(strategy);
      return {
        ...state,
        fetching: false,
        strategies
        // total_records,
        // products
      };
    }
    case 'ADD_STRATEGY_FAILED': {
      return {
        ...state,
        fetching: false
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
      const { data } = action.payload;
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
    case 'GET_SALES_REQUEST': {
      return {
        ...state,
        fetchingForGrid: true
      };
    }
    case 'GET_SALES_SUCCESS': {
      const {total_records, products} = action.payload;
      return {
        ...state,
        fetchingForGrid: false,
        total_records,
        products
      };
    }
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

const repriceReducer = combineReducers({ reprice, current_user: (state = initialState) => state });

export default repriceReducer;
