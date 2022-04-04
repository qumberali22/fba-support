import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';
import { downloadCustomerInvoice } from './utils/generatePDF';

export const clearUpdatedRow = () => (dispatch) => {
  dispatch({ type: 'CLEAR_UPDATED_ROW_FOR_USER_INVOICE' });
}

export const updateInvoice = (id, field, value) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_USER_INVOICE_REQUEST' });
  const shipment_invoice = {
      [field] : value
  };
  return axios({
    method: 'patch',
    url: `/api/v2/invoices/${id}`,
    params: {
      shipment_invoice
    }
  }).then(({ data }) => {
    const { status,shipment_invoice } = data;
    if (status === 200){
      return dispatch({ type: 'UPDATE_USER_INVOICE_SUCCESS', payload: shipment_invoice });
    }
    return dispatch({ type: 'UPDATE_USER_INVOICE_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE_INVOICE',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_USER_INVOICE_FAILED' });
  });
}

export const setUserFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().userInvoices;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: 'in',
        value: userId
      });
    }
  } else {
    if (userId) {
      filters[filterIndex].value = userId;
    } else if (!userId) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_USER_INVOICES', payload: { filters } });
}

export const getUsers = () => (dispatch, getState) => {
  dispatch({ type: 'GET_USERS_FOR_USER_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/invoices/users'
  }).then(({ data }) => {
    return dispatch({ type: 'GET_USERS_FOR_USER_INVOICES_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET USERS FOR USER INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_USERS_FOR_USER_INVOICES_FAILED' });
  });
}

export const getUserInvoices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().userInvoices.pagination;
  const { filters, sortOptions } = getState().userInvoices;
  dispatch({ type: 'GET_USER_INVOICES_REQUEST' });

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
  }).then(({ data }) => {
    return dispatch({ type: 'GET_USER_INVOICES_SUCCESS', payload: data });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET USER INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_USER_INVOICES_FAILED' });
  });
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_USER_INVOICES', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_USER_INVOICES', payload: { pageSize } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().userInvoices;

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

  dispatch({ type: 'SET_FILTERS_USER_INVOICES', payload: { filters } });
}

export const setGridFilters = (gridfilters) => (dispatch, getState) => {
  dispatch({ type: 'SET_FILTERS_USER_INVOICES', payload: { filters: gridfilters } });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_USER_INVOICES', payload: { sortOptions } });
}

export const downloadInvoice = (invoiceId, { companyAddressObj, companyName, companyLogo }) => (dispatch, getState) => {
  dispatch({ type: 'DOWNLOAD_USER_INVOICE_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/invoices/${invoiceId}`
  }).then(({ data }) => {
    const { shipment_invoice, shipment_invoice_items } = data;

    downloadCustomerInvoice({
      invoice: shipment_invoice,
      invoiceItems: shipment_invoice_items,
      chargeList: shipment_invoice.preparation_charges || [],
      companyAddressObj,
      companyName,
      companyLogo
    });

    return dispatch({ type: 'DOWNLOAD_USER_INVOICE_SUCCESS' });
  }).catch((error) => {
    notification['error']({
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'DOWNLOAD_USER_INVOICE_FAILED' });
  });
};
