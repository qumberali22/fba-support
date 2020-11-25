import axios from 'axios';
import { findIndex, isEmpty } from 'lodash';
import { notification } from 'antd';

export const getUserStorageInvoices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().userStorageInvoices.pagination;
  const { filters, sortOptions } = getState().userStorageInvoices;
  dispatch({ type: 'GET_USER_STORAGE_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/storage_invoices/user_invoices',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    dispatch({ type: 'GET_USER_STORAGE_INVOICES_SUCCESS', payload: data });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'GET STORAGE INVOICES',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'GET_USER_STORAGE_INVOICES_FAILED' });
    }
    notification.error({
      message: 'GET STORAGE INVOICES',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USER_STORAGE_INVOICES_FAILED' });
  });
};

export const getWarehouses = () => (dispatch) => {
  dispatch({ type: 'GET_WAREHOUSES_FOR_USER_STORAGE_INVOICES_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/locations/warehouses_by_user'
  }).then(({ data }) => {
    const { warehouses } = data || {};
    dispatch({
      type: 'GET_WAREHOUSES_FOR_USER_STORAGE_INVOICES_SUCCESS',
      payload: { warehouses }
    });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GET WAREHOUSES',
      description: message || error.message,
      top: 65
    });

    dispatch({ type: 'GET_WAREHOUSES_FOR_USER_STORAGE_INVOICES_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_USER_STORAGE_INVOICES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_USER_STORAGE_INVOICES', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_USER_STORAGE_INVOICES', payload: { sortOptions } });
};

export const setMonthFilter = (selectedMonth) => (dispatch, getState) => {
  const { filters } = getState().userStorageInvoices;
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
  dispatch({ type: 'SET_FILTERS_USER_STORAGE_INVOICES', payload: { filters } });
};

export const setYearFilter = (selectedYear) => (dispatch, getState) => {
  const { filters } = getState().userStorageInvoices;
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
  dispatch({ type: 'SET_FILTERS_USER_STORAGE_INVOICES', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().userStorageInvoices;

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
  dispatch({ type: 'SET_FILTERS_USER_STORAGE_INVOICES', payload: { filters } });
};

export const setWarehouseFilter = (warehouseId) => (dispatch, getState) => {
  const { filters } = getState().userStorageInvoices;

  const filterIndex = findIndex(filters, { field: 'warehouse_id' });
  if (filterIndex === -1) {
    if (warehouseId) {
      filters.push({
        field: 'warehouse_id',
        operator: '=',
        value: warehouseId
      });
    }
  } else if (warehouseId) {
    filters[filterIndex].value = warehouseId;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_USER_STORAGE_INVOICES', payload: { filters } });
};

export const getStorageInvoice = (invoiceId) => (dispatch, getState) => {
  dispatch({ type: 'GET_STORAGE_INVOICE_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/storage_invoices/${invoiceId}`
  }).then(({ data }) => {
    const { storage_invoice } = data;

    return dispatch({ type: 'GET_STORAGE_INVOICE_SUCCESS', payload: { storage_invoice } });
  }).catch((error) => {
    notification['error']({
      placement: 'bottomRight',
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_STORAGE_INVOICE_FAILED' });
  });
};