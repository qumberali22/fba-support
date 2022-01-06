import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getTwoStepInvoices = () => (dispatch, getState) => {
  const { currentUser: { authToken }, twoStepInvoices: { pagination, filters } } = getState();
  dispatch({ type: 'GET_TWO_STEP_INVOICES_FOR_USER_REQUEST' });
  return axios({
    method: 'POST',
    url: `${process.env.AO_API_URL}/order/get-user-two-step-invoices?pagenum=${pagination.pageNumber}&perpage=${pagination.pageSize}`,
    params: { filters: JSON.stringify(filters || []) },
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  })
  .then(({data}) => {
    dispatch({ type: 'GET_TWO_STEP_INVOICES_FOR_USER_SUCCESS', payload: data })
  })
  .catch((error) => {
    notification.error({
      message: 'GETTING TWO STEP INVOICES FAILED',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_TWO_STEP_INVOICES_FOR_USER_FAILED`' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {//
  dispatch({ type: 'SET_PAGINATION_TWO_STEP_INVOICES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {//
  dispatch({ type: 'SET_PAGINATION_TWO_STEP_INVOICES', payload: { pageSize } });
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
  dispatch({ type: 'ADD_TWO_STEP_INVOICES_FILTERS', payload: { filters } });
};

export const resetFilters = () => (dispatch) => {
  dispatch({ type: 'RESET_TWO_STEP_INVOICES_FILTERS', payload: { filters: [] } });
};

