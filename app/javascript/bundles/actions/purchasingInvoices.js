import axios from 'axios';
import { findIndex, } from 'lodash';
import { notification } from 'antd';

export const setFilter = ({ value, field, operator }) => (dispatch, getState) => {
  const { filters } = getState().poInvoices;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex === -1) {
    if (value) {
      filters.push({
        field,
        operator,
        value: value
      });
    }
  } else {
    if (value) {
      filters[filterIndex].value = value;
    } else if (!value) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_PURCHASING_INVOICES', payload: { filters } });
}

export const getPurchasingInvoices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().purchasingInvoices.pagination;
  const { filters, sortOptions } = getState().purchasingInvoices;
  dispatch({ type: 'GET_PURCHASING_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices/invoice_numbers',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  })
    .then(({ data }) => {
      const { pending_pos_records, total_records } = data;
      return dispatch({
        type: 'GET_PURCHASING_INVOICES_SUCCESS',
        payload: {
          invoices: pending_pos_records,
          total: total_records
        }
      });
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;

      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET CUSTOMER INVOICES',
        description: message || error.message,
        top: 65
      });

      return dispatch({ type: 'GET_PURCHASING_INVOICES_FAILED' });
    });
};

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_PURCHASING_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/users/all_users'
  })
    .then(({ data }) => {
      return dispatch({
        type: 'GET_USERS_FOR_PURCHASING_INVOICES_SUCCESS',
        payload: data
      });
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;

      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET USERS FOR CUSTOMER INVOICES',
        description: message || error.message,
        top: 65
      });

      return dispatch({ type: 'GET_USERS_FOR_PURCHASING_INVOICES_FAILED' });
    });
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({
    type: 'SET_PAGINATION_PURCHASING_INVOICES',
    payload: { pageNumber }
  });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({
    type: 'SET_PAGINATION_PURCHASING_INVOICES',
    payload: { pageSize }
  });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({
    type: 'SET_SORT_OPTIONS_PURCHASING_INVOICES',
    payload: { sortOptions }
  });
}
