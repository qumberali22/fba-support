import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getPurchaseOrderDetails = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().pendingPoIndices.pagination;
  const { filters, sortOptions } = getState().pendingPoIndices;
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

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PURCHASE_ORDER_DETAILS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PURCHASE_ORDER_DETAILS', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_PURCHASE_ORDER_DETAILS', payload: { sortOptions } });
};
