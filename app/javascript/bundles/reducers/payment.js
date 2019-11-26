import { combineReducers } from 'redux';

const initialState = {
  loading: false
};

const payment = (state = initialState, action) => {
  switch (action.type) {
    case 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_REQUEST': {
      return {
        ...state,
        loading: true
      };
    }
    case 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_SUCCESS': {
      return {
        ...state,
        loading: false
      };
    }
    case 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_FAILED': {
      return {
        ...state,
        loading: false
      };
    }
    default:
      return state;
  }
};

const paymentReducer = combineReducers({ payment,current_user: (state = initialState) => state });

export default paymentReducer;
