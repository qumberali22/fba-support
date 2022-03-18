import axios from 'axios';
import { notification } from 'antd';

export const fetchMarketPlacesSettingDetails = (sale_support_user_id) => (dispatch) => {
  dispatch({ type: 'FETCHING_MARKET_PLACES_SETTING_DETAILS_REQUEST' });

  return axios({
    method: 'GET',
    url: `${process.env.LISTER_BASE_URL}/api/marketplace_settings`,
    params: {
      sale_support_user_id
    }
  }).then(({ data }) => {
    const { success, data: marketPlacesData } = data;
    if (success) {
      return dispatch({ type: 'FETCHING_MARKET_PLACES_SETTING_DETAILS_SUCCESS', payload: { marketPlacesData } });
    }

    notification.error({
      message: 'FETCHING MARKET PLACES SETTING DETAILS',
      description: message || 'Failed To Fetch'
    });

    return dispatch({ type: 'FETCHING_MARKET_PLACES_SETTING_DETAILS_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'FETCHING MARKET PLACES SETTING DETAILS',
      description: message || error.message || 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'FETCHING_MARKET_PLACES_SETTING_DETAILS_FAILED' });
  });
};

export const updateAmazonSettingDetails = (amazon_data_hash) => (dispatch) => {
  dispatch({ type: 'UPDATING_AMAZON_SETTING_DETAILS_REQUEST' });

  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/amazon_lister/amazon_lister_settings`,
    data: { ...amazon_data_hash }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      return dispatch({ type: 'UPDATING_AMAZON_SETTING_DETAILS_SUCCESS', payload: success });
    }

    notification.error({
      message: 'UPDATING AMAZON SETTING DETAILS',
      description: message || 'Failed To Update'
    });

    return dispatch({ type: 'UPDATING_AMAZON_SETTING_DETAILS_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPDATING AMAZON SETTING DETAILS',
      description: message || error.message || 'Failed To Update',
      top: 65
    });

    return dispatch({ type: 'UPDATING_AMAZON_SETTING_DETAILS_FAILED' });
  });
};

export const updateWalmartSettingDetails = (walmart_data_hash) => (dispatch) => {
  dispatch({ type: 'UPDATING_WALMART_SETTING_DETAILS_REQUEST' });

  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/walmart_lister/walmart_lister_settings`,
    data: { ...walmart_data_hash }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      return dispatch({ type: 'UPDATING_WALMART_SETTING_DETAILS_SUCCESS', payload: success });
    }

    notification.error({
      message: 'UPDATING WALMART SETTING DETAILS',
      description: message || 'Failed To Update'
    });

    return dispatch({ type: 'UPDATING_WALMART_SETTING_DETAILS_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPDATING WALMART SETTING DETAILS',
      description: message || error.message || 'Failed To Update',
      top: 65
    });

    return dispatch({ type: 'UPDATING_WALMART_SETTING_DETAILS_FAILED' });
  });
};

export const updateMarketPlaceStatus = (marketplace_status_hash) => (dispatch) => {
  dispatch({ type: 'UPDATING_MARKET_PLACE_STATUS_REQUEST' });

  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/enable_marketplace`,
    data: { ...marketplace_status_hash }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      return dispatch({ type: 'UPDATING_MARKET_PLACE_STATUS_SUCCESS', payload: success });
    }

    notification.error({
      message: 'UPDATING MARKET PLACE STATUS',
      description: message || 'Failed To Update'
    });

    return dispatch({ type: 'UPDATING_MARKET_PLACE_STATUS_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPDATING MARKET PLACE STATUS',
      description: message || error.message || 'Failed To Update',
      top: 65
    });

    return dispatch({ type: 'UPDATING_MARKET_PLACE_STATUS_FAILED' });
  });
};
