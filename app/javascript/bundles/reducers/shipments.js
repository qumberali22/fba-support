import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  shipmentTransportPlans: [],
  total: 0,
  filters: [],
  users: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const shipments = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_USERS_FOR_SHIPMENTS_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_USERS_FOR_SHIPMENTS_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_USERS_FOR_SHIPMENTS_FAILED': {
      return {
        ...state
      };
    }
    case 'SET_FILTERS_SHIPMENTS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_SHIPMENTS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_SHIPMENTS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_SHIPMENTS_SUCCESS': {
      const { total_records, invoices } = action.payload;
      return {
        ...state,
        fetching: false,
        total: total_records,
        shipmentTransportPlans: invoices
      };
    }
    case 'GET_SHIPMENTS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_SHIPMENTS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    default:
      return state;
  }
};

const shipmentsReducer = combineReducers({ shipments });

export default shipmentsReducer;
