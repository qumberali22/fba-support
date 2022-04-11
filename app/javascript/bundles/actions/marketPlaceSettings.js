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
      return dispatch({ type: 'FETCHING_MARKET_PLACES_SETTING_DETAILS_SUCCESS', payload: { success, marketPlacesData } });
    }

    notification.error({
      message: 'FETCHING MARKET PLACES SETTING DETAILS',
      description: message || 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'FETCHING_MARKET_PLACES_SETTING_DETAILS_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data, status } = response || {};
    const { message } = data || {};
    if (status === 404) {
      notification.error({
        message: 'FETCHING MARKET PLACES SETTING DETAILS',
        description: 'FBM not enabled yet, Kindly enable it',
        top: 65
      });
    } else {
      notification.error({
        message: 'FETCHING MARKET PLACES SETTING DETAILS',
        description: message || error.message || 'Failed To Fetch',
        top: 65
      });
    }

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
      description: message || 'Failed To Update',
      top: 65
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
      description: message || 'Failed To Update',
      top: 65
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
      description: message || 'Failed To Update',
      top: 65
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

export const updateAmazonSupplierOnAO = (refreshToken, email) => (dispatch) => {
  dispatch({ type: 'UPDATING_AMAZON_SUPPLIER_ON_AO_REQUEST' });

  return axios({
    method: 'POST',
    url: `${process.env.SUPPLIER_AO_API_BASE_URL}/unauthorized/add-amazon-supplier`,
    data: { refreshToken, email }
  }).then(({ data }) => {
    const { success, message, authToken } = data || {};
    if (success || message === 'Email already exists') {
      return dispatch({ type: 'UPDATING_AMAZON_SUPPLIER_ON_AO_SUCCESS', payload: { success: true, authToken } });
    }

    notification.error({
      message: 'UPDATING AMAZON SUPPLIER ON AO',
      description: message || 'Failed To Update',
      top: 65
    });

    return dispatch({ type: 'UPDATING_AMAZON_SUPPLIER_ON_AO_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPDATING AMAZON SUPPLIER ON AO',
      description: message || error.message || 'Failed To Update',
      top: 65
    });

    return dispatch({ type: 'UPDATING_AMAZON_SUPPLIER_ON_AO_FAILED' });
  });
};

export const updateWalmartSupplierOnAO = (consumerKey, secretKey, email) => (dispatch) => {
  dispatch({ type: 'UPDATING_WALMART_SUPPLIER_ON_AO_REQUEST' });

  return axios({
    method: 'POST',
    url: `${process.env.SUPPLIER_AO_API_BASE_URL}/unauthorized/add_supplier`,
    data: { consumerKey, secretKey, email }
  }).then(({ data }) => {
    const { success, message, createRes: { authToken } = {} } = data || {};
    if (success || message === 'email already exists') {
      return dispatch({ type: 'UPDATING_WALMART_SUPPLIER_ON_AO_SUCCESS', payload: { success: true, authToken } });
    }

    notification.error({
      message: 'UPDATING WALMART SUPPLIER ON AO',
      description: message || 'Failed To Update',
      top: 65
    });

    return dispatch({ type: 'UPDATING_WALMART_SUPPLIER_ON_AO_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPDATING WALMART SUPPLIER ON AO',
      description: message || error.message || 'Failed To Update',
      top: 65
    });

    return dispatch({ type: 'UPDATING_WALMART_SUPPLIER_ON_AO_FAILED' });
  });
};

export const fetchWalmartSupplierStatusFromAO = (authToken) => (dispatch) => {
  dispatch({ type: 'FETCHING_WALMART_SUPPLIER_FROM_AO_REQUEST' });

  return axios({
    method: 'POST',
    url: `${process.env.SUPPLIER_AO_API_BASE_URL}/supplier/check-supplier-walmart`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      return dispatch({ type: 'FETCHING_WALMART_SUPPLIER_FROM_AO_SUCCESS', payload: success });
    }
    return dispatch({ type: 'FETCHING_WALMART_SUPPLIER_FROM_AO_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'FETCHING WALMART SUPPLIER FROM AO',
      description: message || error.message || 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'FETCHING_WALMART_SUPPLIER_FROM_AO_FAILED' });
  });
};

export const fetchAmazonSupplierStatusFromAO = (refreshToken, authToken) => (dispatch) => {
  dispatch({ type: 'FETCHING_AMAZON_SUPPLIER_FROM_AO_REQUEST' });

  return axios({
    method: 'POST',
    url: `${process.env.SUPPLIER_AO_API_BASE_URL}/supplier/check-supplier`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
    data: { refreshToken }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      return dispatch({ type: 'FETCHING_AMAZON_SUPPLIER_FROM_AO_SUCCESS', payload: data });
    }
    return dispatch({ type: 'FETCHING_AMAZON_SUPPLIER_FROM_AO_FAILED', payload: data });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'FETCHING AMAZON SUPPLIER FROM AO',
      description: message || error.message || 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'FETCHING_AMAZON_SUPPLIER_FROM_AO_FAILED', payload: { success: false, message } });
  });
};

export const updateUserAuthToken = (authToken, id) => (dispatch) => {
  dispatch({ type: 'UPDATING_USER_AUTH_TOKEN_REQUEST' })

  return axios({
    method: 'PUT',
    url: `/api/v2/users/${id}`,
    data: {
      user: { auto_ordering_auth_token: authToken }
    }
  }).then(({ data }) => {
    const { status, message } = data;
    if (status === true) {
      notification.success({
        message: 'UPDATE USER AUTH TOKEN',
        description: message || 'Successfully Updated',
        top: 65
      })
      window.location.reload();
    } else {
      notification.error({
        message: 'UPDATE USER AUTH TOKEN',
        description: message || 'Failed To Update',
        top: 65
      })
      return dispatch({ type: 'UPDATING_USER_AUTH_TOKEN_FAILED' })
    }
  }).catch((error) => {
    notification.error({
      message: 'UPDATE USER AUTH TOKEN',
      description: error.message || 'Failed To Update',
      top: 65
    })
    return dispatch({ type: 'UPDATING_USER_AUTH_TOKEN_FAILED' })
  })
}
