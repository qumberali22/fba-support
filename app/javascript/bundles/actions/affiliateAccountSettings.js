import axios from 'axios';
import { notification } from 'antd';

export const updateAccountSettingDetails = ({ client_secret, client_id }) => (dispatch) => {
  dispatch({ type: 'UPDATING_AFFILIATE_ACCOUNT_SETTING_DETAILS_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/affiliates/add_qb',
    data: {
      client_secret,
      client_id
    }
  }).then(({ data }) => {
    const { success, message, auth_url } = data || {};
    if (success) {
      notification.success({
        message: 'UPDATE AFFILIATE ACCOUNT SETTING DETAILS',
        description: message || 'Successfully Updated',
        top: 65
      });
      return dispatch({ type: 'UPDATING_AFFILIATE_ACCOUNT_SETTING_DETAILS_SUCCESS', payload: { auth_url } });
    }

    notification.error({
      message: 'UPDATE AFFILIATE ACCOUNT SETTING DETAILS',
      description: 'Failed To Update',
      top: 65
    });
    return dispatch({ type: 'UPDATING_AFFILIATE_ACCOUNT_SETTING_DETAILS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE AFFILIATE ACCOUNT SETTING DETAILS',
      description: error.message || 'Failed To Update',
      top: 65
    });
    return dispatch({ type: 'UPDATING_AFFILIATE_ACCOUNT_SETTING_DETAILS_FAILED' });
  });
};

export const getAccountSettingDetails = () => (dispatch) => {
  dispatch({ type: 'FETCHING_AFFILIATE_ACCOUNT_SETTING_DETAILS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/affiliates/quickbook'
  }).then(({ data }) => {
    const { quickbook, success } = data || {};
    if (success) return dispatch({ type: 'FETCHING_AFFILIATE_ACCOUNT_SETTING_DETAILS_SUCCESS', payload: quickbook });

    notification.error({
      message: 'GET AFFILIATE ACCOUNT SETTING DETAILS',
      description: 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'FETCHING_AFFILIATE_ACCOUNT_SETTING_DETAILS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'GET AFFILIATE ACCOUNT SETTING DETAILS',
      description: error.message || 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'FETCHING_AFFILIATE_ACCOUNT_SETTING_DETAILS_FAILED' });
  });
};

export const updateShipmentInvoiceSettingDetails = (address) => (dispatch) => {
  dispatch({ type: 'UPDATE_SHIPMENT_INVOICE_SETTING_DETAILS_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/affiliates/update_affiliate_address',
    data: {
      address
    }
  }).then(({ data }) => {
    const { success, message } = data || {};
    if (success) {
      notification.success({
        message: 'UPDATE AFFILIATE ACCOUNT SETTING DETAILS',
        description: message || 'Successfully Updated',
        top: 65
      });
      return dispatch({ type: 'UPDATE_SHIPMENT_INVOICE_SETTING_DETAILS_SUCCESS' });
    }

    notification.error({
      message: 'UPDATE SHIPMENT INVOICE SETTING DETAILS',
      description: 'Failed To Update',
      top: 65
    });
    return dispatch({ type: 'UPDATE_SHIPMENT_INVOICE_SETTING_DETAILS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE SHIPMENT INVOICE SETTING DETAILS',
      description: error.message || 'Failed To Update',
      top: 65
    });
    return dispatch({ type: 'UPDATE_SHIPMENT_INVOICE_SETTING_DETAILS_FAILED' });
  });
};

export const getShipmentInvoiceSettingDetails = () => (dispatch) => {
  dispatch({ type: 'FETCH_SHIPMENT_INVOICE_SETTING_DETAILS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/affiliates/affiliate_address'
  }).then(({ data }) => {
    const { affiliate_address, success } = data || {};
    if (success) {
      dispatch({ type: 'FETCH_SHIPMENT_INVOICE_SETTING_DETAILS_SUCCESS' })
      return { affiliate_address }
    }

    notification.error({
      message: 'GET SHIPMENT INVOICE SETTING DETAILS',
      description: 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'FETCH_SHIPMENT_INVOICE_SETTING_DETAILS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'GET SHIPMENT INVOICE SETTING DETAILS',
      description: error.message || 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'FETCH_SHIPMENT_INVOICE_SETTING_DETAILS_FAILED' });
  });
};
