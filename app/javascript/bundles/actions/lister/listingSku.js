import axios from 'axios';
import { notification } from 'antd';

export const getSuppliers = () => (dispatch) => {

  dispatch({ type: 'GETTING_SUPPLIERS_REQUEST' })

  return axios({
    method: 'get',
    url: `${process.env.LISTER_BASE_URL}/api/supplier_platforms`
  }).then(({ data }) => {
    return dispatch({ type: 'LISTING_SKU_GETTING_SUPPLIERS_SUCCESS', payload: { suppliersList: data } });
  }).catch((error) => {

    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GETTING SUPPLIERS',
      description: message || error.message || 'Failed to Fetch!',
      top: 65
    })

    return dispatch({ type: 'LISTING_SKU_GETTING_SUPPLIERS_FAILED' })
  })
};

export const getEmailsList = () => (dispatch) => {
  dispatch({ type: 'GET_EMAILS_LIST_REQUEST' });

  return axios({
    method: 'GET',
    url: `${process.env.LISTER_BASE_URL}/api/account_details`
  }).then(({ data: d }) => {
    const { success, data } = d || {};
    const dataFiltered = data?.filter(({ email }) => email);
    if (success) {
      dispatch({ type: 'GET_EMAILS_LIST_SUCCESS', payload: { emailsList: dataFiltered } });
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

export const getListerSKUsData = () => (dispatch, getState) => {
  const { pagination } = getState().listingSku;
  const { page_num, per_page } = pagination || {};
  dispatch({ type: 'GET_LISTER_SKUS_DATA_REQUEST' });

  return axios({
    method: 'GET',
    url: 'https://lister.sales.support/api/get_automated_listings',
    params: {
      per_page: per_page || 25,
      page: page_num || 1,
    }
  }).then(({ data: d }) => {
    const { data, total } = d || {};
    dispatch({ type: 'GET_LISTER_SKUS_DATA_SUCCESS', payload: { listingSKUsData: data, total } });
  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GET LISTER SKUs DATA',
      description: message || error.message || 'Something went wrong!',
      top: 65
    });

    dispatch({ type: 'GET_LISTER_SKUS_DATA_FAILED' });
  });
};

export const setPageNum = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_PAGE_NUMBER_FOR_LISTING_SKU', payload: { page_num } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_PER_PAGE_FOR_LISTING_SKU', payload: { per_page } })
}
