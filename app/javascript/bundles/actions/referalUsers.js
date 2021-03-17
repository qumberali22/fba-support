import axios from 'axios';
import { notification } from 'antd'


export const getReferals = () => (dispatch, getState) => {
  const { pagination } = getState().referals;
  const { page_num, per_page } = pagination || {};

  dispatch({ type: 'REFERAL_USERS_REQUEST' })

  return axios({
    method: 'GET',
    url: '/api/v2/users/referral_users',
    params: {
      page: page_num || 1,
      per_page: per_page || 25,
    }
  }).then(({ data }) => {
    console.log('this is the data: ', data)
    const { success, total_records, user_referrals, message, invitation_link } = data || {};
    if (success) {
      notification.success({
        message: 'USER REFERALS FETCHED',
        description: 'Successfully Fetched',
        top: 65
      });
      return dispatch({ type: 'REFERAL_USERS_SUCCESS', payload: { user_referrals, total: total_records, invitation_link } })
    } else {

      notification.error({
        message: 'GET REFERAL USERS',
        description: message || 'Fetching Failed',
        top: 65
      })

      return dispatch({ type: 'REFERAL_USERS_FAILED' })
    }

  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GET REFERAL USERS',
      description: error.message || message || 'Fetching Failed',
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