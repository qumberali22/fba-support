import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getPurchaseOrderDetails = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().purchaseOrderDetails.pagination;
  const { filters, sortOptions } = getState().purchaseOrderDetails;
  dispatch({ type: 'GET_PURCHASE_ORDER_DETAILS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_PURCHASE_ORDER_DETAILS_SUCCESS', payload: data })).catch((error) => {
    notification.error({
      message: 'GET PENDING ORDER DETAILS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_PURCHASE_ORDER_DETAILS_FAILED' });
  });
};

export const clearReducerState = () => (dispatch) => {
  dispatch({ type: 'CLEAR_PURCHASE_ORDERS_DETAILS_STATE' });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().purchaseOrderDetails;
  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: 'contains',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_PURCHASE_ORDER_DETAILS', payload: { filters } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PURCHASE_ORDER_DETAILS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PURCHASE_ORDER_DETAILS', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_PURCHASE_ORDER_DETAILS', payload: { sortOptions } });
};
