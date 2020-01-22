import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getVendors = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().vendors.pagination;
  const { filters, sortOptions } = getState().vendors;
  dispatch({ type: 'GET_VENDORS_REQUEST' });

  return axios({
    method: 'get',
    url: '/vendors',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_VENDORS_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'Get Vendors',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDORS_FAILED' });
  });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().userRemovals;

  const filterIndex = findIndex(filters, { field: 'keyword' });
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

  dispatch({ type: 'SET_FILTERS_VENDORS', payload: { filters } });
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_VENDORS', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_VENDORS', payload: { pageSize } });
}