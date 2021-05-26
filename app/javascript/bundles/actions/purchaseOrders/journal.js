import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getJournals = () => (dispatch, getState) => {
  const { pagination, user_id, filters, without_pagination } = getState().journal;
  const { page_num, per_page } = pagination;
  dispatch({ type: 'FETCH_JOURNAL_REQUEST' });
  return axios({
    method: 'GET',
    url: '/api/v2/pending_po_indices/pos',
    params: {
      page_num: page_num || 1,
      per_page: per_page || 25,
      user_id: user_id || null,
      without_pagination,
      filters_hash: {
        filters: (filters || [])
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'FETCH_JOURNAL_SUCCESS', payload: data })
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET COMBINED ORDERS',
      description: error.message,
      top: 65
    });
  });
}

export const getUserList = () => (dispatch, getState) => {
  dispatch({ type: 'FETCH_USERS_LIST_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/pending_po_indices/users'
  })
    .then(({ data }) => {
      return dispatch({ type: 'FETCH_USERS_LIST_SUCCESS', payload: data })
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;

      notification.error({
        message: 'GET COMBINED ORDERS',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'FETCH_USERS_LIST_FAILED' })
    })
}

export const setPage = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_PAGE_NUMBER', payload: { page_num } });
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_PER_PAGE', payload: { per_page } });
}
export const setUserIdFilter = (user_id) => (dispatch) => {
  dispatch({ type: 'SET_USER_ID', payload: { user_id } })
}


export const searchByKeyword = (keyword) => (dispatch, getState) => {
  const { filters } = getState().combinedOrders;
  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_FOR_JOURNALS_PAGE', payload: { filters } });
}

export const setWithoutPagination = (bool = false) => (dispatch) => {
  if (bool) {
    dispatch({ type: 'SET_WITHOUT_PAGIANTION_TRUE' })
  } else {
    dispatch({ type: 'SET_WITHOUT_PAGIANTION_FALSE' })
  }
}