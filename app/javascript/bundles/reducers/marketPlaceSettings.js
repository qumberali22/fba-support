import { combineReducers } from 'redux';
// import { dropShipUpload } from './dropShip/dropShipUpload';

const initialState = {
  fetchingMarketPlacesSettingDetails: false,
  updatingAmazonSettingDetails: false,
  updatingWalmartSettingDetails: false,
  updatingMarketPlaceStatus: false,
  fetchingAmazonSupplierStatusFromAO: false,
  fetchingWalmartSupplierStatusFromAO: false,
  updatingAmazonSupplierStatusOnAO: false,
  updatingWalmartSupplierStatusOnAO: false,
  updatingUserAuthToken: false
};

const marketPlaceSettings = (state = initialState, action) => {
  switch (action.type) {
    case 'FETCHING_MARKET_PLACES_SETTING_DETAILS_REQUEST': {
      return {
        ...state,
        fetchingMarketPlacesSettingDetails: true
      };
    }
    case 'FETCHING_MARKET_PLACES_SETTING_DETAILS_SUCCESS':
    case 'FETCHING_MARKET_PLACES_SETTING_DETAILS_FAILED': {
      return {
        ...state,
        fetchingMarketPlacesSettingDetails: false,
      };
    }

    case 'UPDATING_AMAZON_SETTING_DETAILS_REQUEST': {
      return {
        ...state,
        updatingAmazonSettingDetails: true
      };
    }
    case 'UPDATING_AMAZON_SETTING_DETAILS_SUCCESS':
    case 'UPDATING_AMAZON_SETTING_DETAILS_FAILED': {
      return {
        ...state,
        updatingAmazonSettingDetails: false,
      };
    }

    case 'UPDATING_WALMART_SETTING_DETAILS_REQUEST': {
      return {
        ...state,
        updatingWalmartSettingDetails: true
      };
    }
    case 'UPDATING_WALMART_SETTING_DETAILS_SUCCESS':
    case 'UPDATING_WALMART_SETTING_DETAILS_FAILED': {
      return {
        ...state,
        updatingWalmartSettingDetails: false,
      };
    }

    case 'UPDATING_MARKET_PLACE_STATUS_REQUEST': {
      return {
        ...state,
        updatingMarketPlaceStatus: true
      };
    }
    case 'UPDATING_MARKET_PLACE_STATUS_SUCCESS':
    case 'UPDATING_MARKET_PLACE_STATUS_FAILED': {
      return {
        ...state,
        updatingMarketPlaceStatus: false,
      };
    }
    
    case 'UPDATING_AMAZON_SUPPLIER_ON_AO_REQUEST': {
      return {
        ...state,
        updatingAmazonSupplierStatusOnAO: true
      };
    }
    case 'UPDATING_AMAZON_SUPPLIER_ON_AO_SUCCESS':
    case 'UPDATING_AMAZON_SUPPLIER_ON_AO_FAILED': {
      return {
        ...state,
        updatingAmazonSupplierStatusOnAO: false,
      };
    }
    
    case 'UPDATING_WALMART_SUPPLIER_ON_AO_REQUEST': {
      return {
        ...state,
        updatingWalmartSupplierStatusOnAO: true
      };
    }
    case 'UPDATING_WALMART_SUPPLIER_ON_AO_SUCCESS':
    case 'UPDATING_WALMART_SUPPLIER_ON_AO_FAILED': {
      return {
        ...state,
        updatingWalmartSupplierStatusOnAO: false,
      };
    }
    
    case 'FETCHING_WALMART_SUPPLIER_FROM_AO_REQUEST': {
      return {
        ...state,
        fetchingWalmartSupplierStatusFromAO: true
      };
    }
    case 'FETCHING_WALMART_SUPPLIER_FROM_AO_SUCCESS':
    case 'FETCHING_WALMART_SUPPLIER_FROM_AO_FAILED': {
      return {
        ...state,
        fetchingWalmartSupplierStatusFromAO: false,
      };
    }

    case 'FETCHING_AMAZON_SUPPLIER_FROM_AO_REQUEST': {
      return {
        ...state,
        fetchingAmazonSupplierStatusFromAO: true
      };
    }
    case 'FETCHING_AMAZON_SUPPLIER_FROM_AO_SUCCESS':
    case 'FETCHING_AMAZON_SUPPLIER_FROM_AO_FAILED': {
      return {
        ...state,
        fetchingAmazonSupplierStatusFromAO: false,
      };
    }
    
    case 'UPDATING_USER_AUTH_TOKEN_REQUEST': {
      return {
        ...state,
        updatingUserAuthToken: true
      };
    }
    case 'UPDATING_USER_AUTH_TOKEN_SUCCESS':
    case 'UPDATING_USER_AUTH_TOKEN_FAILED': {
      return {
        ...state,
        updatingUserAuthToken: false,
      };
    }

    default:
      return state;
  }
};

const marketPlaceSettingsReducer = combineReducers({ marketPlaceSettings });
export default marketPlaceSettingsReducer;
