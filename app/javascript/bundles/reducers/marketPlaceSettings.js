import { combineReducers } from 'redux';

const initialState = {
  fetchingMarketPlacesSettingDetails: false,
  updatingAmazonSettingDetails: false,
  updatingWalmartSettingDetails: false,
  updatingMarketPlaceStatus: false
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

    default:
      return state;
  }
};

const marketPlaceSettingsReducer = combineReducers({ marketPlaceSettings });
export default marketPlaceSettingsReducer;
