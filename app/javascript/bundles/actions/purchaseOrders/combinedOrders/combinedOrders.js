import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getCombinedOrders = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().combinedOrders.pagination;
  const { filters, sortOptions } = getState().combinedOrders;
  dispatch({ type: 'GET_COMBINED_ORDERS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/purchase_orders/stats_by_order_id',
    params: {
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_COMBINED_ORDERS_SUCCESS', payload: data })).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET COMBINED ORDERS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_COMBINED_ORDERS_FAILED' });
  });
};

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_COMBINED_ORDERS_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/users/all_users'
  }).then(({ data }) => dispatch({ type: 'GET_USERS_COMBINED_ORDERS_SUCCESS', payload: data })).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET USERS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USERS_COMBINED_ORDERS_FAILED' });
  });
};

export const setUserNameFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().combinedOrders;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: '=',
        value: userId
      });
    }
  } else if (userId) {
    filters[filterIndex].value = userId;
  } else if (!userId) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_FOR_COMBINED_ORDERS', payload: { filters } });
};


export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().combinedOrders;
  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: 'like',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_FOR_COMBINED_ORDERS', payload: { filters } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_COMBINED_ORDERS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_COMBINED_ORDERS', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_FOR_COMBINED_ORDERS', payload: { sortOptions } });
};
