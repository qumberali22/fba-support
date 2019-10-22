import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

export const getCustomerInvoices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().customerInvoices.pagination;
  const { filters, sortOptions } = getState().customerInvoices;
  dispatch({ type: 'GET_CUSTOMER_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/invoices',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters: (filters || []),
      sortOptions: (sortOptions || {})
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_CUSTOMER_INVOICES_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET CUSTOMER INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_CUSTOMER_INVOICES_FAILED' });
  });
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_CUSTOMER_INVOICES', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_CUSTOMER_INVOICES', payload: { pageSize } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().sales;
  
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

  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters } });
}

export const setGridFilters = (gridfilters) => (dispatch, getState) => {
  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters: gridfilters } });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_SALES', payload: { sortOptions } });
}
