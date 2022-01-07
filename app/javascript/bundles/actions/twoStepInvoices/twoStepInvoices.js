import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getTwoStepInvoices = (isAdmin) => (dispatch, getState) => {
  const { currentUser: { authToken }, twoStepInvoices: { pagination, filters } } = getState();
  dispatch({ type: 'GET_TWO_STEP_INVOICES_REQUEST' });
  return axios({
    method: 'POST',
    url: `${process.env.AO_API_URL}/order/get-all-two-step-invoices?pagenum=${pagination.pageNumber}&perpage=${pagination.pageSize}`,
    params: { filters: JSON.stringify(filters || []) },
    data: {isAdmin},
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
  .then(({data}) => {
    dispatch({ type: 'GET_TWO_STEP_INVOICES_SUCCESS', payload: data })
  })
  .catch((error) => {
    notification.error({
      message: 'GETTING TWO STEP INVOICES FAILED',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_TWO_STEP_INVOICES_FAILED' });
  });
};

export const getTwoStepInvoiceUsers = () => (dispatch, getState) => {
  const { currentUser: { authToken }} = getState();
  dispatch({ type: 'GET_TWO_STEP_INVOICE_USERS_REQUEST' });
  return axios({
    method: 'POST',
    url: `${process.env.AO_API_URL}/order/get-all-two-step-invoice-users`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
  .then(({data}) => {
    dispatch({ type: 'GET_TWO_STEP_INVOICE_USERS_SUCCESS', payload: data })
  })
  .catch((error) => {
    notification.error({
      message: 'GETTING TWO STEP INVOICES FAILED',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_TWO_STEP_INVOICE_USERS_FAILED' });
  });
};

export const setPagination = (data) => (dispatch) => {//
  dispatch({ type: 'SET_PAGINATION', payload: { ...data } });
};
export const setPageNumber = (pageNumber) => (dispatch) => {//
  dispatch({ type: 'SET_PAGINATION', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {//
  dispatch({ type: 'SET_PAGINATION', payload: { pageSize } });
};

export const addToFilters = ({ field, operator, value }) => (dispatch, getState) => {
  const { filters } = getState().twoStepInvoices;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex === -1) {
    if (field) {
      filters.push({ field, operator, value });
    }
  } else if (field) {
    filters[filterIndex].value = value;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'ADD_FILTERS', payload: { filters } });
};

export const resetFilters = () => (dispatch) => {
  dispatch({ type: 'RESET_FILTERS', payload: { filters: [] } });
};

