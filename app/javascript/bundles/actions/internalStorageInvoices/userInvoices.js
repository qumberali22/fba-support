import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';
import { downloadCustomerInvoice } from '../utils/generatePDF';

export const clearUpdatedRow = () => (dispatch) => {
  dispatch({ type: 'CLEAR_UPDATED_ROW_FOR_END_USER_STORAGE_INVOICE' });
};

export const updateInvoice = (id, field, value) => (dispatch) => {
  dispatch({ type: 'UPDATE_END_USER_STORAGE_INVOICE_REQUEST' });
  const shipment_invoice = {
    [field]: value
  };
  return axios({
    method: 'patch',
    url: `/api/v2/invoices/${id}`,
    params: {
      shipment_invoice
    }
  }).then(({ data }) => {
    const { status,shipment_invoice } = data;
    if (status === 200) {
      return dispatch({ type: 'UPDATE_END_USER_STORAGE_INVOICE_SUCCESS', payload: shipment_invoice });
    }
    return dispatch({ type: 'UPDATE_END_USER_STORAGE_INVOICE_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE INVOICE',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_END_USER_STORAGE_INVOICE_FAILED' });
  });
};

export const setUserFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().userStorageInvoices;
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

  dispatch({ type: 'SET_FILTERS_END_USER_STORAGE_INVOICES', payload: { filters } });
};

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_END_USER_STORAGE_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/invoices/users'
  }).then(({ data }) => dispatch({ type: 'GET_USERS_FOR_END_USER_STORAGE_INVOICES_SUCCESS', payload: data })).catch((error) => {
    notification.error({
      message: 'GET USERS FOR USER INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_USERS_FOR_END_USER_STORAGE_INVOICES_FAILED' });
  });
};

export const getUserStorageInvoices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().userStorageInvoices.pagination;
  const { filters, sortOptions } = getState().userStorageInvoices;
  dispatch({ type: 'GET_END_USER_STORAGE_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/invoices/user_invoices',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_END_USER_STORAGE_INVOICES_SUCCESS', payload: data })).catch((error) => {
    notification.error({
      message: 'GET USER INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_END_USER_STORAGE_INVOICES_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_END_USER_STORAGE_INVOICES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_END_USER_STORAGE_INVOICES', payload: { pageSize } });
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

  dispatch({ type: 'SET_FILTERS_END_USER_STORAGE_INVOICES', payload: { filters } });
};

export const setGridFilters = (gridfilters) => (dispatch) => {
  dispatch({ type: 'SET_FILTERS_END_USER_STORAGE_INVOICES', payload: { filters: gridfilters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_END_USER_STORAGE_INVOICES', payload: { sortOptions } });
};

export const downloadInvoice = (invoiceId) => (dispatch) => {
  dispatch({ type: 'DOWNLOAD_END_USER_STORAGE_INVOICE_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/invoices/${invoiceId}`
  }).then(({ data }) => {
    const { shipment_invoice, shipment_invoice_items } = data;

    downloadCustomerInvoice({
      invoice: shipment_invoice,
      invoiceItems: shipment_invoice_items,
      chargeList: shipment_invoice.preparation_charges || []
    });

    return dispatch({ type: 'DOWNLOAD_END_USER_STORAGE_INVOICE_SUCCESS' });
  }).catch((error) => {
    notification.error({
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'DOWNLOAD_END_USER_STORAGE_INVOICEE_FAILED' });
  });
};
