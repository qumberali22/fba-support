
import axios from 'axios';
import { findIndex } from 'lodash';
import { message, notification } from 'antd';


export const getPendingPoDetails = (poId) => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().pendingPos.pagination;
  const { filters, sortOptions } = getState().pendingPos;
  dispatch({ type: "GET_PENDING_PO_DETAILS_REQUEST" });

  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/${poId}`,
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_PENDING_PO_DETAILS_SUCCESS', payload: data })).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'ERROR',
      description: message || error.message,
      top: 65
    });

    return dispatch({ type: 'GET_PENDING_PO_FAILED' });
  });
};

export const deletePendingPO = (id) => (dispatch) => {
  dispatch({ type: 'DELETE_PENDING_POS_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/pending_pos/${id}`
  }).then(({ data }) => {
    notification.success({
      message: 'DELETE PENDING PO',
      description: 'pending pos deleted successfully',
      top: 65
    });

    dispatch({
      type: 'DELETE_PENDING_POS_SUCCESS',
      payload: data
    });
  })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'DELETE PENDING PO',
        description: message || error.message || 'Failed to Delete',
        top: 65
      });
      return dispatch({ type: 'DELETE_PENDING_POS_FAILED' });
    });
};

export const updatePendingPo = ({ id, updateObj }) => (dispatch) => {
  dispatch({ type: 'UPDATE_PENDING_PO_REQUEST' });
  return axios({
    method: 'put',
    url: `/api/v2/pending_pos/${id}`,
    params: {
      id,
      pending_po: JSON.stringify({ ...updateObj })
    }
  }).then(({ data }) => {
    const { success, pending_po } = data;

    if (success) {
      return dispatch({ type: 'UPDATE_PENDING_PO_SUCCESS', payload: { pending_po } });
    }
    return dispatch({ type: 'UPDATE_PENDING_PO_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE PENDING PO FAILED',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'UPDATE_PENDING_PO_FAILED' });
  });
};
export const getTotalQuantities = (ids, poId) => (dispatch) => {
  dispatch({ type: 'GET_TOTAL_QUANTITIES_REQUEST' });
  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/${poId}/stats`,
    params: {
      pending_pos_ids: ids
    }
  }).then(({ data }) => {
    const { stats } = data;
    return dispatch({ type: 'GET_TOTAL_QUANTITIES_SUCCESS', payload: { stats } });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'ERROR',
      description: message || error.message,
      top: 65
    });
    return dispatch({ type: 'GET_TOTAL_QUANTITIES_FAILED' });
  });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().pendingPos;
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
  dispatch({ type: 'SET_FILTERS_PENDING_PO_DETAILS', payload: { filters } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PENDING_PO_DETAILS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PENDING_PO_DETAILS', payload: { pageSize } });
};
