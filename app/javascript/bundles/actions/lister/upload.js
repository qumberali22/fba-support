import axios from 'axios';
import { notification } from 'antd';

export const submitWalkmartFile = ({ url }) => (dispatch) => {
  dispatch({
    type: 'SUBMIT_WALMART_FILE_FOR_JSON_REQUEST',
    payload: { fetching: true }
  });

  return axios({
    method: 'POST',
    url: '/api/v2/file_uploads/submit_walmart_file',
    data: { url }
  })
    .then(({ data }) => {
      dispatch({
        type: 'SUBMIT_WALMART_FILE_FOR_JSON_SUCCESS',
        payload: { fetching: false }
      });

      notification.success({
        message: 'SUBMIT WALMART FILE',
        description: data.message,
        top: 65
      });
      return { isSuccess: true };
    })
    .catch(({ response, message }) => {
      notification.error({
        message: 'SUBMIT WALMART FILE',
        description: response?.data?.message || message,
        top: 65
      });

      dispatch({
        type: 'SUBMIT_WALMART_FILE_FOR_JSON_FAILED',
        payload: { fetching: false }
      });

      return { isSuccess: false };
    });
};

export const setFetching = ({ fetching }) => (dispatch) => {
  dispatch({
    type: 'SUBMIT_WALMART_FILE_FOR_JSON_REQUEST',
    payload: { fetching }
  });
}

export const getDataForGrid = (userId) => (dispatch, getState) => {
  const { pagination } = getState().upload;
  const { page_num, per_page } = pagination || {};
  dispatch({ type: 'GET_LIST_MATCHES_REQUEST' })
  return axios({
    method: 'GET',
    url: `https://lister.sales.support/api/matches/${userId}/list_matches`,
    params: {
      per_page: per_page || 25,
      page: page_num || 1,
    }
  }).then(({ data }) => {
    console.log('this is the data: ', { data });
    if (data) {
      const { total } = data || {};
      notification.success({
        message: 'GET LIST MATCHES',
        description: 'Getting List Successful',
        top: 65
      });
      return dispatch({ type: 'GET_LIST_MATCHES_SUCCESSFULL', payload: { list: data.data, total } })
    } else {
      notification.error({
        message: 'GET LIST MATCHES',
        description: 'Getting List Failed',
        top: 65
      });
      return dispatch({ type: 'GET_LIST_MATCHES_FAILED' })
    }
  }).catch((error) => {
    notification.error({
      message: 'GET LIST MATCHES',
      description: error.message || 'Getting List Failed',
      top: 65
    });
    return dispatch({ type: 'GET_LIST_MATCHES_FAILED' })
  })
}

export const setPageNum = (page_num) => (dispatch) => {
  console.log('this is the ')
  dispatch({ type: 'SET_PAGE_NUMBER', payload: { page_num } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_PER_PAGE', payload: { per_page } })
}