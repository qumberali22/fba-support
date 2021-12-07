import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

export const setInventoryActionFilter = (inventoryAction) => (dispatch, getState) => {
  const { filters } = getState().masterRemovalOrders;
  const filterIndex = findIndex(filters, { field: 'inventory_action' });
  if (filterIndex === -1) {
    if (inventoryAction) {
      filters.push({
        field: 'inventory_action',
        operator: 'in',
        value: inventoryAction
      });
    }
  } else {
    if (inventoryAction) {
      filters[filterIndex].value = inventoryAction;
    } else if (!inventoryAction) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_MASTER_REMOVAL_ORDERS', payload: { filters } });
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_MASTER_REMOVAL_ORDERS', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_MASTER_REMOVAL_ORDERS', payload: { pageSize } });
}

export const sendToPO = (id) => (dispatch, getState) => {
  dispatch({ type: 'PLACE_ORDER_FOR_FBA_REMOVAL_SHIPMENT_REQUEST' });

  return axios({
    method: 'post',
    url: `/api/v2/fba_removal_shipments/${id}/add_to_po`
  }).then(({ data }) => {
    const { success, message } = data;
    if (success){
      notification.success({
        message: 'Place Order',
        description: message,
        top: 65
      });
      return dispatch({ type: 'PLACE_ORDER_FOR_FBA_REMOVAL_SHIPMENT_SUCCESS' });
    }

    notification.warning({
      message: 'Place Order',
      description: message,
      top: 65
    });
    return dispatch({ type: 'PLACE_ORDER_FOR_FBA_REMOVAL_SHIPMENT_FAILED' });

  }).catch((error) => {
    notification['error']({
      message: 'Place Order',
      description: error.message,
      top: 65
    });

    dispatch({ type: 'PLACE_ORDER_FOR_FBA_REMOVAL_SHIPMENT_FAILED' });
  });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().masterRemovalOrders;

  const filterIndex = findIndex(filters, { field: 'keyword'  });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: 'contains',
        value: keyword
      });
    }
  } else {
    if (keyword) {
      filters[filterIndex].value = keyword;
    } else {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_MASTER_REMOVAL_ORDERS', payload: { filters } });
}

export const setUserFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().masterRemovalOrders;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: 'in',
        value: userId
      });
    }
  } else {
    if (userId) {
      filters[filterIndex].value = userId;
    } else if (!userId) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_MASTER_REMOVAL_ORDERS', payload: { filters } });
}

export const getUsers = () => (dispatch, getState) => {
  dispatch({ type: 'GET_USERS_FOR_MASTER_REMOVAL_ORDERS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/fba_removal_shipments/users'
  }).then(({ data }) => {
    return dispatch({ type: 'GET_USERS_FOR_MASTER_REMOVAL_ORDERS_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET USERS FOR MASTER REMOVAL ORDERS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_USERS_FOR_MASTER_REMOVAL_ORDERS_FAILED' });
  });
}

export const getMasterRemovalOrders = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().masterRemovalOrders.pagination;
  const { filters, sortOptions } = getState().masterRemovalOrders;
  dispatch({ type: 'GET_MASTER_REMOVAL_ORDERS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/fba_removal_shipments/get_master_records',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_MASTER_REMOVAL_ORDERS_SUCCESS', payload: data });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET MASTER REMOVAL ORDERS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_MASTER_REMOVAL_ORDERS_FAILED' });
  });
}