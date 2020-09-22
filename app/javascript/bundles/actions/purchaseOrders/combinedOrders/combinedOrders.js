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

export const attachMultiplePo = (poNames, orderId) => (dispatch) => {
  dispatch({ type: 'ATTACH_MULTIPLE_POS_REQUEST' });
  return axios({
    method: 'put',
    url: '/api/v2/purchase_orders/attach_pos_with_order_id',
    params: {
      po_names: poNames,
      order_id: orderId
    }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      notification.success({
        message: 'ATTACH MULTIPLE POS',
        description: message,
        top: 65
      });
      return dispatch({ type: 'ATTACH_MULTIPLE_POS_SUCCESS' });
    }
    notification.warning({
      message: 'ATTACH MULTIPLE POS',
      description: message,
      top: 65
    });
    return dispatch({ type: 'ATTACH_MULTIPLE_POS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'ATTACH MULTIPLE POS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'ATTACH_MULTIPLE_POS_FAILED' });
  });
};

export const getStatsByOrderId = (orderId, isExporting) => (dispatch) => {
  dispatch({
    type: isExporting ? 'EXPORT_DATA_AS_XLSX_REQUEST' : 'GET_STATS_BY_ORDER_ID_REQUEST'
  });
  return axios({
    method: 'get',
    url: '/api/v2/purchase_orders/stats_by_order_id_ppoi_based',
    params: {
      order_id: orderId
    }
  }).then(({ data }) => {
    const { success, message } = data;
    if (!success && message) {
      notification.error({
        message: 'EXPORT DATA AS XLSX',
        description: message,
        duration: 5,
        top: 65
      });
      return dispatch({
        type: isExporting ? 'EXPORT_DATA_AS_XLSX_FAILED' : 'GET_STATS_BY_ORDER_ID_FAILED'
      });
    }
    return dispatch({
      type: isExporting ? 'EXPORT_DATA_AS_XLSX_SUCCESS' : 'GET_STATS_BY_ORDER_ID_SUCCESS', payload: data
    });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: isExporting ? 'EXPORT DATA AS XLSX' : 'GET PENDING PO',
      description: error.message,
      top: 65
    });
    return dispatch({
      type: isExporting ? 'EXPORT_DATA_AS_XLSX_FAILED' : 'GET_STATS_BY_ORDER_ID_FAILED'
    });
  });
};

export const updateDistroCost = ({ id, distroCost }) => (dispatch) => {
  dispatch({ type: 'UPDATE_DISTRO_COST_REQUEST' });
  return axios({
    method: 'put',
    url: `/api/v2/pending_pos/${id}`,
    params: {
      pending_po: JSON.stringify({
        distro_cost: distroCost
      })
    }
  }).then(({ data }) => {
    notification.success({
      message: 'UPDATE DISTRO COST',
      description: 'Distro cost updated successfully !',
      top: 65
    });
    return dispatch({ type: 'UPDATE_DISTRO_COST_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE DISTRO COST',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'UPDATE_DISTRO_COST_FAILED' });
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
