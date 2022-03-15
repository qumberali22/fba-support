import axios from 'axios';
import { notification } from 'antd';

export const fetchMarketPlaceSettingDetails = () => (dispatch) => {
  dispatch({ type: 'FETCHING_MARKET_PLACE_SETTING_DETAILS_REQUEST' });

  return axios({
    method: 'GET',
    url: ''
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      return dispatch({ type: 'FETCHING_MARKET_PLACE_SETTING_DETAILS_SUCCESS', payload: { success } });
    }

    notification.error({
      message: 'FETCHING MARKET PLACE SETTING DETAILS',
      description: message || 'Failed To Fetch'
    });

    return dispatch({ type: 'FETCHING_MARKET_PLACE_SETTING_DETAILS_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'FETCHING MARKET PLACE SETTING DETAILS',
      description: message || error.message || 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'FETCHING_MARKET_PLACE_SETTING_DETAILS_FAILED' });
  });
};

export const updateMarketPlaceSettingDetails = () => (dispatch) => {
  dispatch({ type: 'UPDATING_MARKET_PLACE_SETTING_DETAILS_REQUEST' });

  return axios({
    method: 'POST',
    url: 'api/validate_credentials'
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      return dispatch({ type: 'UPDATING_MARKET_PLACE_SETTING_DETAILS_SUCCESS', payload: { success } });
    }

    notification.error({
      message: 'UPDATING MARKET PLACE SETTING DETAILS',
      description: message || 'Failed To Update'
    });

    return dispatch({ type: 'UPDATING_MARKET_PLACE_SETTING_DETAILS_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPDATING MARKET PLACE SETTING DETAILS',
      description: message || error.message || 'Failed To Update',
      top: 65
    });

    return dispatch({ type: 'UPDATING_MARKET_PLACE_SETTING_DETAILS_FAILED' });
  });
};

export const updateWalmartInformedMarketDetails = ({ id, informed_marketplace_id, informed_api_key_flag, informed_marketplace_key }) => (dispatch) => {
  dispatch({ type: 'UPDATE_WALMART_INFORMED_MARKET_DETAILS_REQUEST' })

  return axios({
    method: 'PUT',
    url: `/users/${id}`,
    data: {
      informed_marketplace_id,
      informed_api_key_flag,
      informed_marketplace_key
    }
  }).then(({ data }) => {
    const { status, message } = data || {};
    if (status === true) {
      notification.success({
        message: message,
        description: 'Walmart Plus Account updation successful',
        top: 65
      })
      dispatch({ type: 'UPDATE_WALMART_INFORMED_MARKET_DETAILS_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'WALMART PLUS FAILED',
      description: error.message,
      top: 65
    })
    dispatch({ type: 'UPDATE_WALMART_INFORMED_MARKET_DETAILS_FAILED' })
  })
};

export const getWalmartInformedMarketDetails = (id) => (dispatch) => {
  dispatch({ type: 'GET_WALMART_INFORMED_MARKET_DETAILS_REQUEST' })

  return axios({
    method: 'GET',
    url: `/users/${id}`
  }).then(({ data }) => {

    const { status, message } = data || {};
    if (status === true) {
      notification.success({
        message: message,
        description: 'Walmart Plus Account updation successful',
        top: 65
      })
      dispatch({ type: 'GET_WALMART_INFORMED_MARKET_DETAILS_SUCCESS', payload: data })
    }
  }).catch((error) => {
    notification.error({
      message: 'WALMART PLUS FAILED',
      description: error.message,
      top: 65
    })
    dispatch({ type: 'GET_WALMART_INFORMED_MARKET_DETAILS_FAILED' })
  })
};
