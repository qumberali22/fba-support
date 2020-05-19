import { combineReducers } from 'redux';

const initialState = {
  work_orders: [],
  filters: [],
  fetching: false
};

const beltRemovals = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_WORK_ORDERS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_WORK_ORDERS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'SET_FILTERS_FOR_BELT_REMOVAL': {
      return {
        ...state,
        ...action.payload
      };
    }
    default:
      return state;
  }
};
const beltRemovalReducer = combineReducers({ beltRemovals });
export default beltRemovalReducer;
