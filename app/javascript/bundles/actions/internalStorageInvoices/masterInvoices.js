import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, isEmpty } from 'lodash';
import { notification } from 'antd';

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_MASTER_STORAGE_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/storage_invoices/users'
  }).then(({ data }) => dispatch({ type: 'GET_USERS_FOR_MASTER_STORAGE_INVOICES_SUCCESS', payload: data })).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'GET USERS FOR STORAGE INVOICES',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'GET_USERS_FOR_MASTER_STORAGE_INVOICES_FAILED' });
    }
    notification.error({
      message: 'GET USERS FOR STORAGE INVOICES',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USERS_FOR_MASTER_STORAGE_INVOICES_FAILED' });
  });
};

export const getMasterStorageInvoices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().masterStorageInvoices.pagination;
  const { filters, sortOptions } = getState().masterStorageInvoices;
  dispatch({ type: 'GET_MASTER_STORAGE_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/storage_invoices',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_MASTER_STORAGE_INVOICES_SUCCESS', payload: data })).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'GET STORAGE INVOICES',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'GET_MASTER_STORAGE_INVOICES_FAILED' });
    }
    notification.error({
      message: 'GET STORAGE INVOICES',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_MASTER_STORAGE_INVOICES_FAILED' });
  });
};

export const updateRemovalInvoiceApprovedDate = (id, value) => (dispatch) => {
  dispatch({ type: 'APPROVE_STORAGE_INVOICES_REQUEST' });

  return axios({
    method: 'post',
    url: `/api/v2/storage_invoices/${id}/approve`,
    params: {
      approval_date: value
    }
  }).then(({ data }) => dispatch({ type: 'APPROVE_STORAGE_INVOICES_SUCCESS', payload: data })).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'APPROVE STORAGE INVOICES',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'APPROVE_STORAGE_INVOICES_FAILED' });
    }
    notification.error({
      message: 'APPROVE STORAGE INVOICES',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'APPROVE_STORAGE_INVOICES_FAILED' });
  });
};

export const updateRemovalInvoicePaidDate = (id, paid_date) => (dispatch) => {
  dispatch({ type: 'PAYMENT_STORAGE_INVOICES_REQUEST' });

  return axios({
    method: 'post',
    url: `/api/v2/storage_invoices/${id}/paid`,
    params: {
      paid_date
    }
  }).then(({ data }) => dispatch({ type: 'PAYMENT_STORAGE_INVOICES_SUCCESS', payload: data })).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'STORAGE INVOICE PAYMENT',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'PAYMENT_STORAGE_INVOICES_FAILED' });
    }
    notification.error({
      message: 'STORAGE INVOICE PAYMENT',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'PAYMENT_STORAGE_INVOICES_FAILED' });
  });
};

export const setApprovalStatusFilter = (status) => (dispatch, getState) => {
  const { filters } = getState().masterStorageInvoices;
  const filterIndex = findIndex(filters, { field: 'status' });
  if (filterIndex === -1) {
    filters.push({
      field: 'status',
      value: status
    });
  } else if (status) {
    filters[filterIndex].value = status;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_MASTER_STORAGE_INVOICES', payload: { filters } });
};

export const setYearFilter = (selectedYear) => (dispatch, getState) => {
  const { filters } = getState().masterStorageInvoices;
  const filterIndex = findIndex(filters, { field: 'year' });
  if (filterIndex === -1) {
    filters.push({
      field: 'year',
      value: selectedYear
    });
  } else if (selectedYear) {
    filters[filterIndex].value = selectedYear;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_MASTER_STORAGE_INVOICES', payload: { filters } });
};

export const setMonthFilter = (selectedMonth) => (dispatch, getState) => {
  const { filters } = getState().masterStorageInvoices;
  const filterIndex = findIndex(filters, { field: 'month' });
  if (filterIndex === -1) {
    filters.push({
      field: 'month',
      value: selectedMonth
    });
  } else if (selectedMonth) {
    filters[filterIndex].value = selectedMonth;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_MASTER_STORAGE_INVOICES', payload: { filters } });
};

export const setUserFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().masterStorageInvoices;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: 'in',
        value: userId
      });
    }
  } else if (userId) {
    filters[filterIndex].value = userId;
  } else if (!userId) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_MASTER_STORAGE_INVOICES', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().masterStorageInvoices;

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
  dispatch({ type: 'SET_FILTERS_MASTER_STORAGE_INVOICES', payload: { filters } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_MASTER_STORAGE_INVOICES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_MASTER_STORAGE_INVOICES', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_MASTER_STORAGE_INVOICES', payload: { sortOptions } });
};

export const clearUpdatedRow = () => (dispatch) => {
  dispatch({ type: 'CLEAR_UPDATED_ROW_FOR_STORAGE_INVOICE' });
};

export const confirmPayment = (amount, userId) => (dispatch) => {
  dispatch({ type: 'CONFIRM_PAYMENT_FOR_STORAGE_INVOICES_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/charges/create_charge',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      amount,
      id: userId
    }
  }).then(({ data }) => {
    const { success, error } = data;
    if (success) {
      notification.success({
        message: 'CONFIRM PAYMENT',
        description: 'payment successful!',
        top: 65
      });
      return dispatch({ type: 'CONFIRM_PAYMENT_FOR_STORAGE_INVOICES_SUCCESS', success });
    }
    notification.warning({
      message: 'CONFIRM PAYMENT',
      description: error,
      top: 65
    });

    return dispatch({ type: 'CONFIRM_PAYMENT_FOR_STORAGE_INVOICES_FAILED', success });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'CONFIRM PAYMENT',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'CONFIRM_PAYMENT_FOR_STORAGE_INVOICES_FAILED' });
    }
    notification.error({
      message: 'CONFIRM PAYMENT',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'CONFIRM_PAYMENT_FOR_STORAGE_INVOICES_FAILED' });
  });
};
