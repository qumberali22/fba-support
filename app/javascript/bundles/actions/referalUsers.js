import axios from 'axios';
import { notification } from 'antd'


export const getReferals = () => (dispatch, getState) => {
  const { pagination } = getState().referals;
  const { page_num, per_page } = pagination || {};

  dispatch({ type: 'REFERAL_USERS_REQUEST' })

  return axios({
    method: 'GET',
    url: '/api/v2/affiliates',
    params: {
      page: page_num,
      per_page: per_page,
      filters_hash: {
        filters: [],
        sortOptions: []
      }
    }
  }).then(({ data }) => {
    if (data) {
      const { total_records, users } = data || {};
      return dispatch({ type: 'REFERAL_USERS_SUCCESS', payload: { users, total: total_records } })
    } else {
      return dispatch({ type: 'REFERAL_USERS_FAILED' })
    }

  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GET REFERAL USERS',
      description: error.message || message,
      top: 65
    });

    return dispatch({ type: 'REFERAL_USERS_FAILED' });
  })
}

export const setPageNumber = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_PAGE_NUMBER', payload: { page_num } })
}

export const setPageSize = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_PAGE_SIZE', payload: { per_page } })
}