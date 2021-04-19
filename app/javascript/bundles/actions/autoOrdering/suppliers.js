import axios from 'axios';
import { notification } from 'antd';

export const getSuppliers = () => (dispatch, getState) => {
  dispatch({ type: 'FETCHING_SUPPLIER_REQUEST' })
  return axios({
    method: 'GET',
    url: `http://localhost:4000/api/v1/supplier/all`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: supplier } = data || {};
      return dispatch({ type: 'FETCHING_SUPPLIER_SUCCESS', payload: { supplier: supplier[0] } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Suppliers FAILED',
      description: error.message || 'Fetching Suppliers Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_SUPPLIER_FALSE' });
    return { error };
  })
}

export const addSupplier = (values) => (dispatch, getState) => {
  const { id } = getState().currentUser;

  dispatch({ type: 'ADDING_SUPPLIER_REQUEST' });
  return axios({
    method: 'POST',
    url: `http://localhost:4000/api/v1/supplier/add`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    data: {
      userId: id,
      marketPlace: 'amazon',
      ...values
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'ADDING_SUPPLIER_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'Adding Supplier FAILED',
      description: error.message || 'Adding Supplier Failed',
      top: 65
    })
    dispatch({ type: 'ADDING_SUPPLIER_FALSE' })
    return { error }
  })
}

export const updateSupplier = (values) => (dispatch, getState) => {
  const { id } = getState().currentUser;
  dispatch({ type: 'UPDATING_SUPPLIER_REQUEST' })
  return axios({
    method: 'PUT',
    url: `http://localhost:4000/api/v1/supplier/update/${values.id}`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    data: {
      userId: id,
      ...values
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'UPDATING_SUPPLIER_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'Updating Supplier FAILED',
      description: error.message || 'Updating Supplier Failed',
      top: 65
    })
    dispatch({ type: 'UPDATING_SUPPLIER_FALSE' })
    return { error }
  })
}

export const getSupplierSetting = () => (dispatch, getState) => {
  dispatch({ type: 'FETCHING_SUPPLIER_SETTING_REQUEST' })
  return axios({
    method: 'GET',
    url: `http://localhost:4000/api/v1/supplier_setting/all`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: setting } = data || {};
      return dispatch({ type: 'FETCHING_SUPPLIER_SETTING_SUCCESS', payload: { setting: setting[0] } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Supplier Settings FAILED',
      description: error.message || 'Fetching Supplier Settings Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_SUPPLIER_SETTING_FALSE' });
    return { error };
  })
}

export const addSupplierSetting = (values) => (dispatch, getState) => {
  const { id } = getState().currentUser;

  dispatch({ type: 'ADDING_SUPPLIER_SETTING_REQUEST' });
  return axios({
    method: 'POST',
    url: `http://localhost:4000/api/v1/supplier_setting/add`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    data: {
      userId: id,
      marketPlace: 'amazon',
      ...values
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'ADDING_SUPPLIER_SETTING_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'Adding Supplier Settings FAILED',
      description: error.message || 'Adding Supplier Settings Failed',
      top: 65
    })
    dispatch({ type: 'ADDING_SUPPLIER_SETTING_FALSE' })
    return { error }
  })
}

export const updateSupplierSetting = (values) => (dispatch, getState) => {
  const { id } = getState().currentUser;
  dispatch({ type: 'UPDATING_SUPPLIER_SETTING_REQUEST' })
  return axios({
    method: 'PUT',
    url: `http://localhost:4000/api/v1/supplier_setting/update/${values.id}`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    data: {
      userId: id,
      ...values
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'UPDATING_SUPPLIER_SETTING_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'Updating Supplier Settings FAILED',
      description: error.message || 'Updating Supplier Settings Failed',
      top: 65
    })
    dispatch({ type: 'UPDATING_SUPPLIER_SETTING_FALSE' })
    return { error }
  })
}
