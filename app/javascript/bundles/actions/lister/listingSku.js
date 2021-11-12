import axios from 'axios';
import { notification } from 'antd';

export const getSuppliers = () => (dispatch) => {

  dispatch({ type: 'GETTING_SUPPLIERS_REQUEST' })

  return axios({
    method: 'get',
    url: `${process.env.LISTER_BASE_URL}/api/supplier_platforms`
  }).then(({ data }) => {
    return dispatch({ type: 'GETTING_SUPPLIERS_SUCCESS', payload: { suppliersList: data } });
  }).catch((error) => {

    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GETTING SUPPLIERS',
      description: message || error.message || 'Failed to Fetch!',
      top: 65
    })

    return dispatch({ type: 'GETTING_SUPPLIERS_FAILED' })
  })
};

export const getEmailsList = () => (dispatch) => {
  dispatch({ type: 'GET_EMAILS_LIST_REQUEST' });

  return axios({
    method: 'GET',
    url: `${process.env.LISTER_BASE_URL}/api/account_details`
  }).then(({ data: d }) => {
    const { success, data } = d;
    if (success) {
      dispatch({ type: 'GET_EMAILS_LIST_SUCCESS', payload: { emailsList: data } });
    }
    else {
      dispatch({ type: 'GET_EMAILS_LIST_FAILED' });
    }
  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GET ACCOUNT DETAILS',
      description: message || error.message || 'Failed to Fetch!',
      top: 65
    });

    dispatch({ type: 'GET_EMAILS_LIST_FAILED' });
  });
};

export const uploadListingSKUs = (obj) => (dispatch) => {
  dispatch({ type: 'UPLOAD_LISTING_SKU_REQUEST' });

  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/skus_automation`,
    data: {
      ...obj
    }
  }).then(({ data }) => {
    console.log(data);
    dispatch({ type: 'UPLOAD_LISTING_SKU_SUCCESS' });
  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPLOAD LISTING SKU',
      description: message || error.message || 'Something went wrong!',
      top: 65
    });

    dispatch({ type: 'UPLOAD_LISTING_SKU_FAILED' });
  });
};
