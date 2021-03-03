import axios from 'axios';
import { notification } from 'antd';
import { findIndex } from 'lodash'

export const getProfitableMatches = (userId) => (dispatch, getState) => {

  console.log(process.env.LISTER_AUTH_TOKEN)
  const { pagination, search_term } = getState().profitableMatches;
  const { per_page, page_num } = pagination || {};
  dispatch({ type: 'FETCHING_PROFITABLE_MATCHES_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.LISTER_BASE_URL}/api/potential_matches/${userId}/list`,
    headers: {
      'Authorization': `${process.env.LISTER_AUTH_TOKEN}`
    },
    params: {
      per_page: per_page || 25,
      page: page_num || 1,
      search_term: search_term || ''
    }
  }).then(({ data }) => {
    if (data) {
      const { data: gridData, total } = data || {}

      return dispatch({ type: 'FETCHING_PROFITABLE_MATCHES_SUCCESS', payload: { gridData, total } })
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING GRID DATA FAILED',
      description: error.message || 'Fetching Data Failed',
      top: 65
    })
    dispatch({ type: 'FETCHING_PROFITABLE_MATCHES_FALSE' })
    return { error }
  })
}

export const getPreSignedUrl = (file_name, uploadedItems) => (dispatch) => {
  dispatch({ type: 'GET_PRESIGNED_URL' });
  return axios({
    method: 'GET',
    url: '/api/v2/pos/presiged_url',
    params: {
      file_name
    }
  }).then(({ data }) => {
    if (data) {
      const { url } = data || {};
      uploadToS3({ url, uploadedItems }).then((res) => {
        notification.success({
          message: 'UPLOAD TO S3 SUCCESSFULL',
          description: 'Uploading To s3 Successfull',
          top: 65
        });
      })
      return { url };
    }
  }).catch((error) => {
    dispatch({ type: 'GET_PRESIGNED_URL_FAILED' });
    return { error }
  })
}

const uploadToS3 = ({ url, uploadedItems }) => {
  return axios({
    method: 'PUT',
    url,
    headers: {
      'Content-Type': 'application/json'
    },
    data: JSON.stringify(uploadedItems)
  }).then(({ data }) => {
    if (data) {
      return data
    } else {
      return;
    }
  }).catch((error) => {
    notification.error({
      message: 'UPLOADING TO S3',
      description: error.message || 'Uploading to s3 Failed'
    });
    return { error }
  })
}

export const saveToDataBase = (url, uploadType) => (dispatch, getState) => {
  return axios({
    method: 'POST',
    url: '/api/v2/file_uploads/potential_matches',
    data: {
      url: url,
      source_type: uploadType
    }
  }).then(({ data }) => {
    const { message, success } = data || {}
    if (success) {
      return dispatch({ type: 'GET_PRESIGNED_URL_SUCCESS', payload: success });
    } else {
      notification.error({
        message: 'URL SAVED IN DATABASE FAILED',
        description: message || 'Url Saved in Database Failed',
        top: 65
      });
      return dispatch({ type: 'GET_PRESIGNED_URL_FAILED', payload: success });
    }
  }).catch((error) => {
    notification.error({
      message: 'URL SAVED IN DATABASE FAILED',
      description: error.message || 'Url Saved in Database Failed',
      top: 65
    });
    dispatch({ type: 'GET_PRESIGNED_URL_FAILED' });
  })
}
export const approve = ({ match_id, id, destination_identifier }) => (dispatch) => {

  dispatch({ type: 'APPROVE_REQUEST' })
  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/potential_matches/${id}/approve`,
    headers: {
      'Authorization': `${process.env.LISTER_AUTH_TOKEN}`
    },
    data: {
      match_id,
      destination_identifier
    }
  }).then(({ data }) => {
    const { success, message, data: returnedData } = data || {}
    if (success) {
      return dispatch({ type: 'APPROVE_REQUEST_SUCCESS', payload: { returnedData } })
    }
  }).catch((error) => {
    notification.error({
      message: 'APPROVE REQUEST FAILED',
      description: error.message || 'Cannot Approve',
      top: 65
    });
    return dispatch({ type: 'APPROVE_REQUEST_FAILED', payload: { error } })
  })
}

export const disapprove = ({ match_id, id }) => (dispatch) => {
  dispatch({ type: 'DIS-APPROVE_REQUEST' })
  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/potential_matches/${id}/disapprove`,
    headers: {
      'Authorization': `${process.env.LISTER_AUTH_TOKEN}`
    },
    data: {
      match_id
    }
  }).then(({ data }) => {
    const { success, message, data: returnedData } = data || {}
    if (success) {
      return dispatch({ type: 'DIS-APPROVE_REQUEST_SUCCESS', payload: { returnedData } })
    }
  }).catch((error) => {
    notification.error({
      message: 'APPROVE REQUEST FAILED',
      description: error.message || 'Cannot Approve',
      top: 65
    });
    return dispatch({ type: 'DIS-APPROVE_REQUEST_FAILED', payload: { error } })
  })
}

export const changePageSize = (per_page) => (dispatch) => {
  dispatch({ type: 'CHANGE_PER_PAGE', payload: { per_page } })
}
export const changePage = (page_num) => (dispatch) => {
  dispatch({ type: 'CHANGE_PAGE_NUM', payload: { page_num } })
}

export const setSuggestionMatches = (matches) => (dispatch) => {
  dispatch({ type: 'SET_SUGGESTION_MATCHES', payload: matches })
}
export const clearSuggestionMatches = () => (dispatch) => {
  dispatch({ type: 'CLEAR_SUGGESTION_MATCHES' })
}

export const keywordFilter = (value) => (dispatch) => {
  dispatch({ type: 'SET_FILTER', payload: { search_term: value } })
}