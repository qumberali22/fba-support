const initialState = {
  fetchingAccountSettingDetails: false,
  updatingAccountSettingDetails: false,
};

const affiliateAccountSettings = (state = initialState, action) => {
  switch (action.type) {
    case 'FETCHING_AFFILIATE_ACCOUNT_SETTING_DETAILS_REQUEST': {
      return {
        ...state,
        fetchingAccountSettingDetails: true
      };
    }
    case 'FETCHING_AFFILIATE_ACCOUNT_SETTING_DETAILS_SUCCESS': {
      return {
        ...state,
        fetchingAccountSettingDetails: false,
        ...action.payload
      };
    }
    case 'FETCHING_AFFILIATE_ACCOUNT_SETTING_DETAILS_FAILED': {
      return {
        ...state,
        fetchingAccountSettingDetails: false
      };
    }

    case 'UPDATING_AFFILIATE_ACCOUNT_SETTING_DETAILS_REQUEST': {
      return {
        ...state,
        updatingAccountSettingDetails: true
      };
    }
    case 'UPDATING_AFFILIATE_ACCOUNT_SETTING_DETAILS_SUCCESS':
    case 'UPDATING_AFFILIATE_ACCOUNT_SETTING_DETAILS_FAILED': {
      return {
        ...state,
        updatingAccountSettingDetails: false,
      };
    }

    default:
      return state;
  }
};

export default affiliateAccountSettings;
