import axios from 'axios';
import { notification } from 'antd';

export const getProfitableMatches = (userId) => (dispatch, getState) => {
  const { pagination } = getState().profitableMatches;
  const { per_page, page_num } = pagination || {};
  dispatch({ type: 'FETCHING_PROFITABLE_MATCHES_REQUEST' })
  return axios({
    method: 'GET',
    url: `https://lister.sales.support/api/matches/${userId}/list_matches`,
    params: {
      per_page: per_page || 25,
      page: page_num || 1,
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
        dispatch({ type: 'GET_PRESIGNED_URL_SUCCESS' })
      })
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

export const changePageSize = (per_page) => (dispatch) => {
  dispatch({ type: 'CHANGE_PER_PAGE', payload: { per_page } })
}
export const changePage = (page_num) => (dispatch) => {
  dispatch({ type: 'CHANGE_PAGE_NUM', payload: { page_num } })
}