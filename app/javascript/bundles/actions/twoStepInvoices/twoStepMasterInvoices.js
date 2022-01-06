import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getTwoStepInvoices = () => (dispatch, getState) => {
  const { currentUser: { authToken }, twoStepInvoices: { pagination, filters } } = getState();
  console.log("🚀 ~ file: twoStepMasterInvoices.js ~ line 7 ~ getTwoStepInvoices ~ getState()", getState())
  dispatch({ type: 'GET_TWO_STEP_INVOICES_FOR_USER_REQUEST' });
  return axios({
    method: 'POST',
    url: `${process.env.AO_API_URL}/order/get-all-two-step-invoices?pagenum=${pagination.pageNumber}&perpage=${pagination.pageSize}`,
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

export const getUserRemovalInvoices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().twoStepInvoices.pagination;
  const { filters, sortOptions } = getState().twoStepInvoices;
  dispatch({ type: 'GET_REMOVAL_INVOICES_FOR_USER_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/removal_invoices/user_invoices',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    dispatch({ type: 'GET_REMOVAL_INVOICES_FOR_USER_SUCCESS', payload: data });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET REMOVAL INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_REMOVAL_INVOICES_FOR_USER_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_USER_REMOVAL_INVOICES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_USER_REMOVAL_INVOICES', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_USER_REMOVAL_INVOICES', payload: { sortOptions } });
};

export const setMonthFilter = (selectedMonth) => (dispatch, getState) => {
  const { filters } = getState().twoStepInvoices;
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
  dispatch({ type: 'SET_FILTERS_USER_REMOVAL_INVOICES', payload: { filters } });
};

export const setYearFilter = (selectedYear) => (dispatch, getState) => {
  const { filters } = getState().twoStepInvoices;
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
  dispatch({ type: 'SET_FILTERS_USER_REMOVAL_INVOICES', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().twoStepInvoices;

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
  dispatch({ type: 'SET_FILTERS_USER_REMOVAL_INVOICES', payload: { filters } });
};
