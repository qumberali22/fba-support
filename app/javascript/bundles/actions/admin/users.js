import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getUsers = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().adminUsers.pagination;
  const { filters, sortOptions } = getState().adminUsers;
  dispatch({ type: 'GET_USERS_FOR_ADMIN_DASHBOARD_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/users',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    const { status, message } = data;
    if (status === 404) {
      notification.error({
        message: 'GET USERS',
        description: message,
        top: 65
      });
      return dispatch({ type: 'GET_USERS_FOR_ADMIN_DASHBOARD_FAILED' });
    }
    return dispatch({ type: 'GET_USERS_FOR_ADMIN_DASHBOARD_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET USERS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USERS_FOR_ADMIN_DASHBOARD_FAILED' });
  });
};

export const getUsersForAffiliates = () => (dispatch) => {
  dispatch({ type: 'GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/users/all_users'
  }).then(({ data }) => {
    const { status, message } = data;
    if (status === 404) {
      notification.error({
        message: 'GET AFFILIATE USERS',
        description: message,
        top: 65
      });
      return dispatch({ type: 'GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_FAILED' });
    }
    return dispatch({ type: 'GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET AFFILIATE USERS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_ADMIN_USERS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_ADMIN_USERS', payload: { pageSize } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().customerInvoices;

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

  dispatch({ type: 'SET_FILTERS_CUSTOMER_INVOICES', payload: { filters } });
};

export const setGridFilters = (gridfilters) => (dispatch) => {
  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters: gridfilters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_ADMIN_USERS', payload: { sortOptions } });
};
