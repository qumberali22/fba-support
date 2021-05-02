import axios from 'axios';
import { notification } from 'antd';

export const getOrders = () => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'FETCHING_ORDERS_REQUEST' })
  return axios({
    method: 'GET',
    url: `http://localhost:4000/api/v1/order/all`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: orders } = data || {};
      return dispatch({ type: 'FETCHING_ORDERS_SUCCESS', payload: { orders } });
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
