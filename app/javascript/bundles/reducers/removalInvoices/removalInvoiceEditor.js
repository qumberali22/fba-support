import { combineReducers } from 'redux';

const initialState = {
  fetching: false
};

const removalInvoiceEditor = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_INVOICE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_REMOVAL_INVOICE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_REMOVAL_INVOICE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

export default removalInvoiceEditor;
