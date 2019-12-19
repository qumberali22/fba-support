import { combineReducers } from 'redux';

const initialState = {
  fetching: false
};

const removalDetails = (state = initialState, action) => {
  switch (action.type) {
    case 'SAVE_ITEM_FOR_STORAGE_REQUEST':
    case 'PLACE_ORDER_FOR_FBA_REMOVAL_SHIPMENT_DETAILS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'SAVE_ITEM_FOR_STORAGE_SUCCESS':
    case 'PLACE_ORDER_FOR_FBA_REMOVAL_SHIPMENT_DETAILS_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SAVE_ITEM_FOR_STORAGE_FAILED':
    case 'PLACE_ORDER_FOR_FBA_REMOVAL_SHIPMENT_DETAILS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_FBA_REMOVAL_SHIPMENT_DETAILS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_FBA_REMOVAL_SHIPMENT_DETAILS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_FBA_REMOVAL_SHIPMENT_DETAILS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'UPLOAD_IMAGES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'UPLOAD_IMAGES_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'UPLOAD_IMAGES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'UPDATE_SHIPMENT_FOR_REMOVAL_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'UPDATE_SHIPMENT_FOR_REMOVAL_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetching: false
      };
    }
    case 'UPDATE_SHIPMENT_FOR_REMOVAL_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

const fbaremovalshipmentsDetailsReducer = combineReducers({ removalDetails });

export default fbaremovalshipmentsDetailsReducer;
