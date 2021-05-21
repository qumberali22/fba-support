import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getSimplePurchaseOrders = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().simplePurchaseOrders.pagination;
  const { filters, sortOptions } = getState().simplePurchaseOrders;
  dispatch({ type: 'GET_SIMPLE_PURCHASE_ORDERS_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/purchase_orders/vendors_with_pos',
    params: {
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) =>{
    const { vendors, total_records } = data || {};
    return dispatch({ type: 'GET_SIMPLE_PURCHASE_ORDERS_SUCCESS', payload: { total_records, vendors } })
  })
   .catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET SIMPLE PURCHASE ORDERS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_SIMPLE_PURCHASE_ORDERS_FAILED' });
  });
};

export const getVendors = () => (dispatch) => {
  dispatch({ type: 'GET_VENDORS_FOR_SIMPLE_PURCHASE_ORDERS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pos/vendors'
  }).then(({ data }) => {
    const { vendors } = data;
    return dispatch({ type: 'GET_VENDORS_FOR_SIMPLE_PURCHASE_ORDERS_SUCCESS', payload: vendors });
  }).catch((error) => {
    notification.error({
      message: 'GET VENDORS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDORS_FOR_SIMPLE_PURCHASE_ORDERS_FAILED' });
  });
};

export const setVendorNameFilter = (vendorId) => (dispatch, getState) => {
  const { filters } = getState().simplePurchaseOrders;
  const filterIndex = findIndex(filters, { field: 'id' });
  if (filterIndex === -1) {
    if (vendorId) {
      filters.push({
        field: 'id',
        operator: '=',
        value: vendorId
      });
    }
  } else if (vendorId) {
    filters[filterIndex].value = vendorId;
  } else if (!vendorId) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_SIMPLE_PURCHASE_ORDERS', payload: { filters } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_SIMPLE_PURCHASE_ORDERS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_SIMPLE_PURCHASE_ORDERS', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_SIMPLE_PURCHASE_ORDERS', payload: { sortOptions } });
};

export const clearFilters = () => (dispatch) => {
  dispatch({ type: 'CLEAR_FILTERS' });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().simplePurchaseOrders;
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

  dispatch({ type: 'SET_FILTERS_SIMPLE_PURCHASE_ORDERS', payload: { filters } });
};

