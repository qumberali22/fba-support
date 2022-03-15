import { combineReducers } from 'redux';
import upload from '../reducers/lister/upload';

const initialState = {
  fetchingSettingDetails: false,
  updatingSettingDetails: false,
  setting_details: []
};

const marketPlaceSettings = (state = initialState, action) => {
  switch (action.type) {
    case 'FETCHING_MARKET_PLACE_SETTING_DETAILS_REQUEST': {
      return {
        ...state,
        fetchingSettingDetails: true
      };
    }
    case 'FETCHING_MARKET_PLACE_SETTING_DETAILS_SUCCESS': {
      return {
        ...state,
        fetchingSettingDetails: false,
        ...action.payload
      };
    }
    case 'FETCHING_MARKET_PLACE_SETTING_DETAILS_FAILED': {
      return {
        ...state,
        fetchingSettingDetails: false
      };
    }

    case 'UPDATING_MARKET_PLACE_SETTING_DETAILS_REQUEST': {
      return {
        ...state,
        updatingSettingDetails: true
      };
    }
    case 'UPDATING_MARKET_PLACE_SETTING_DETAILS_SUCCESS': {
      return {
        ...state,
        updatingSettingDetails: false,
        ...action.payload
      };
    }
    case 'UPDATING_MARKET_PLACE_SETTING_DETAILS_FAILED': {
      return {
        ...state,
        updatingSettingDetails: false
      };
    }
    default:
      return state;
  }
};

const marketPlaceSettingsReducer = combineReducers({ marketPlaceSettings, upload });
export default marketPlaceSettingsReducer;
