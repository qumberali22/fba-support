import axios from 'axios';
import { notification } from 'antd';

export const getCredentials = () => (dispatch, getState) => {
  dispatch({ type: 'FETCHING_BUYING_CREDENTIALS_REQUEST' })
  return axios({
    method: 'GET',
    url: `http://localhost:4000/api/v1/target_account/all`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: credentials } = data || {};
      return dispatch({ type: 'FETCHING_BUYING_CREDENTIALS_SUCCESS', payload: { credentials, total: credentials.length } })
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Buying Credentials FAILED',
      description: error.message || 'Fetching Buying Credentials Failed',
      top: 65
    })
    dispatch({ type: 'FETCHING_BUYING_CREDENTIALS_FALSE' })
    return { error }
  })
}

export const addCredential = (values) => (dispatch, getState) => {
  const { id } = getState().currentUser;

  dispatch({ type: 'ADDING_BUYING_CREDENTIALS_REQUEST' });
  return axios({
    method: 'POST',
    url: `http://localhost:4000/api/v1/target_account/add`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    data: {
      userId: id,
      ...values
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'ADDING_BUYING_CREDENTIALS_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'Adding Buying Credential FAILED',
      description: error.message || 'Adding Buying Credential Failed',
      top: 65
    })
    dispatch({ type: 'ADDING_BUYING_CREDENTIALS_FALSE' })
    return { error }
  })
}

export const updateCredential = (values) => (dispatch, getState) => {
  const { id } = getState().currentUser;
  dispatch({ type: 'UPDATING_BUYING_CREDENTIALS_REQUEST' })
  return axios({
    method: 'PUT',
    url: `http://localhost:4000/api/v1/target_account/update/${values.id}`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    data: {
      userId: id,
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
  dispatch({ type: 'DELETE_BUYING_CREDENTIALS_REQUEST' })
  return axios({
    method: 'DELETE',
    url: `http://localhost:4000/api/v1/target_account/${cardId}`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    // data: {
    //   userId: id,
    //   ...values
    // }
  }).then(({ data }) => {
    console.log({ del: data });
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
