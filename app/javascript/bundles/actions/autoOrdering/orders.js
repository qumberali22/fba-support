import axios from 'axios';
import { notification } from 'antd';

export const getOrders = () => (dispatch, getState) => {
  const { currentUser: { authToken }, orders: { pagination } } = getState();
  dispatch({ type: 'FETCHING_ORDERS_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/all/?pagenum=${pagination.page_num}&perpage=${pagination.per_page}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: orders, count: total } = data || {};
      return dispatch({ type: 'FETCHING_ORDERS_SUCCESS', payload: { orders, total } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Suppliers FAILED',
      description: error.message || 'Fetching Suppliers Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_ORDERS_FALSE' });
    return { error };
  })
}
export const setPageNum = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PAGE_NO', payload: { page_num } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PER_PAGE', payload: { per_page } })
}
