import axios from 'axios';
import { notification } from 'antd';

export const getCredentials = () => (dispatch, getState) => {
  const { currentUser: { authToken }, credentials: { pagination } } = getState();
  dispatch({ type: 'FETCHING_BUYING_CREDENTIALS_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/target_account/all/?pagenum=${pagination.page_num}&perpage=${pagination.per_page}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: credentials, count: total } = data || {};
      return dispatch({ type: 'FETCHING_BUYING_CREDENTIALS_SUCCESS', payload: { credentials, total } })
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Buying Credentials FAILED',
      description: error.message || 'Fetching Buying Credentials Failed',
      top: 65
    })
    dispatch({ type: 'FETCHING_BUYING_CREDENTIALS_FAILED' })
    return { error }
  })
}

export const addCredential = (values) => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'ADDING_BUYING_CREDENTIALS_REQUEST' });
  return axios({
    method: 'POST',
    url: `${process.env.AO_API_URL}/target_account/add`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
    data: {
      ...values
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'ADDING_BUYING_CREDENTIALS_SUCCESS' })
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'Adding Buying Credential FAILED',
      description: message || 'Adding Buying Credential Failed',
      top: 65
    })
    dispatch({ type: 'ADDING_BUYING_CREDENTIALS_FALSE' })
    return { error }
  })
}

export const updateCredential = (values) => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'UPDATING_BUYING_CREDENTIALS_REQUEST' })
  return axios({
    method: 'PUT',
    url: `${process.env.AO_API_URL}/target_account/update/${values.id}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
    data: {
      ...values
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'UPDATING_BUYING_CREDENTIALS_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'Updating Buying Credential FAILED',
      description: error.message || 'Updating Buying Credential Failed',
      top: 65
    })
    dispatch({ type: 'UPDATING_BUYING_CREDENTIALS_FALSE' })
    return { error }
  })
}

export const deleteCredential = (cardId) => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'DELETE_BUYING_CREDENTIALS_REQUEST' })
  return axios({
    method: 'DELETE',
    url: `${process.env.AO_API_URL}/target_account/${cardId}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      notification.success({
        message: 'Delete Buying Credential',
        description: 'Successfully Deleted Buying Credential',
        top: 65
      });
      return dispatch({ type: 'DELETE_BUYING_CREDENTIALS_SUCCESS' });
    }
  }).catch((error) => {
    notification.error({
      message: 'Deleting Card FAILED',
      description: error.message || 'Deleting Card Failed',
      top: 65
    });
    dispatch({ type: 'DELETE_BUYING_CREDENTIALS_FALSE' });
    return { error };
  });
}

export const setPageNum = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_CREDENTIALS_PAGE_NO', payload: { page_num } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_CREDENTIALS_PER_PAGE', payload: { per_page } })
}
