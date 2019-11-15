import axios from 'axios';
import { notification } from 'antd';

export const getRemovalOrders = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().removal_orders.pagination;
  const { filters, sortOptions } = getState().removal_orders;
  dispatch({ type: 'GET_REMOVAL_ORDERS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/fba_removal_orders',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_REMOVAL_ORDERS_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'Get Removal Orders',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_REMOVAL_ORDERS_FAILED' });
  });
};

export const updateRemovalOrder = (id, field, value) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_REMOVAL_ORDER_REQUEST' });
  
  return axios({
    method: 'patch',
    url: `/api/v2/fba_removal_orders/${id}`,
    params: {
      [field]: value
    }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success){
      notification.success({
        message: 'UPDATE REMOVAL ORDER',
        description: message,
        top: 65
      });
      return dispatch({ type: 'UPDATE_REMOVAL_ORDER_SUCCESS' });
    }
    notification.warning({
      message: 'UPDATE REMOVAL ORDER',
      description: message,
      top: 65
    });
    return dispatch({ type: 'UPDATE_REMOVAL_ORDER_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE REMOVAL ORDER',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_REMOVAL_ORDER_FAILED' });
  });
}

export const clearUpdatedRow = () => (dispatch) => {
  dispatch({ type: 'CLEAR_UPDATED_ROW_FOR_INVOICE' });
}