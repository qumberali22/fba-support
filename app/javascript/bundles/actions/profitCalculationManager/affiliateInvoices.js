/* eslint-disable import/no-extraneous-dependencies */
import axios from 'axios';
import { notification } from 'antd';
import { findIndex, extend } from 'lodash';
import moment from 'moment';

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_AFFILIATE_INVOICES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_AFFILIATE_INVOICES', payload: { pageSize } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().affiliateInvoices;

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
  } else if (filterIndex !== -1 && !keyword) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_AFFILIATE_INVOICES', payload: { filters } });
};

export const setYearFilter = (selectedYear) => (dispatch, getState) => {
  const { filters } = getState().affiliateInvoices;
  const filterIndex = findIndex(filters, { field: 'year' });
  if (filterIndex === -1) {
    filters.push({
      field: 'year',
      value: selectedYear
    });
  } else if (selectedYear) {
    filters[filterIndex].value = selectedYear;
  } else if (filterIndex !== -1 && !selectedYear) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_AFFILIATE_INVOICES', payload: { filters } });
};

export const setMonthFilter = (selectedMonth) => (dispatch, getState) => {
  const { filters } = getState().affiliateInvoices;
  const filterIndex = findIndex(filters, { field: 'month' });
  if (filterIndex === -1) {
    filters.push({
      field: 'month',
      value: selectedMonth
    });
  } else if (selectedMonth) {
    filters[filterIndex].value = selectedMonth;
  } else if (filterIndex !== -1 && !selectedMonth) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_AFFILIATE_INVOICES', payload: { filters } });
};

export const setUserFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().affiliateInvoices;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1 && userId) {
    filters.push({
      field: 'user_id',
      value: userId
    });
  } else if (userId) {
    filters[filterIndex].value = userId;
  } else if (filterIndex !== -1 && !userId) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_AFFILIATE_INVOICES', payload: { filters } });
};

export const setApprovalStatusFilter = (status) => (dispatch, getState) => {
  const { filters } = getState().affiliateInvoices;
  const filterIndex = findIndex(filters, { field: 'status' });
  if (filterIndex === -1) {
    filters.push({
      field: 'status',
      value: status
    });
  } else if (status) {
    filters[filterIndex].value = status;
  } else if (filterIndex !== -1 && !status) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_AFFILIATE_INVOICES', payload: { filters } });
};

export const setInvoiceTypeFilter = (status) => (dispatch, getState) => {
  const { filters } = getState().affiliateInvoices;
  const filterIndex = findIndex(filters, { field: 'invoice_type' });
  if (filterIndex === -1) {
    filters.push({
      field: 'invoice_type',
      value: status
    });
  } else if (status) {
    filters[filterIndex].value = status;
  } else if (filterIndex !== -1 && !status) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_AFFILIATE_INVOICES', payload: { filters } });
};

export const getAffiliateInvoices = (userId) => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().affiliateInvoices.pagination;
  const { filters, sortOptions, affiliate_manager_id: manager_id } = getState().affiliateInvoices;
  dispatch({ type: 'GET_AFFILIATE_INVOICES_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/affiliate_invoices',
    params: {
      manager_id,
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    const {
      total_invoices: totalInvoices,
      affiliate_invoices: invoices,
      latest_updated_at: latestUpdatedAt
    } = data;

    const isRegenerateInvoice = latestUpdatedAt && moment(latestUpdatedAt).add(1, 'hour') < moment();

    return dispatch({
      type: 'GET_AFFILIATE_INVOICES_SUCCESS',
      payload: {
        invoices,
        totalInvoices,
        isRegenerateInvoice
      }
    });
  }).catch((error) => {
    notification.error({
      message: 'GET AFFILIATE INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_AFFILIATE_INVOICES_FAILED' });
  });
};

export const setAffiliateManagerId = (affiliate_manager_id) => (dispatch) => {
  dispatch({ type: 'SET_AFFILIATE_ID_FOR_AFFILIATE_INVOICES', payload: { affiliate_manager_id } });
};

export const setSelectedUser = (value) => (dispatch) => {
  dispatch({
    type: 'SET_SELECTED_USER_FOR_AFFILIATE_INVOICES',
    payload: value
  });
};

export const getUsers = (isOwner) => (dispatch, getState) => {
  const { affiliate_manager_id } = getState().affiliateInvoices;

  let params = {};
  let url = '/api/v2/affiliates/all_affiliates';
  if (affiliate_manager_id || !isOwner) {
    url = '/api/v2/affiliates/affiliate_users'
    extend(params, {
      affiliate_manager_id
    })
  }

  dispatch({ type: 'GET_USERS_FOR_AFFILIATE_INVOICES_REQUEST' });
  return axios({
    method: 'get',
    url,
    params
  }).then(({ data }) => {
    const { status, message } = data;
    if (status === 404) {
      notification.error({
        message: 'GET USERS',
        description: message,
        top: 65
      });
      return dispatch({ type: 'GET_USERS_FOR_AFFILIATE_INVOICES_FAILED' });
    }
    if (affiliate_manager_id || !isOwner) {
      const { affiliate_users } = data || {}
      return dispatch({ type: 'GET_USERS_FOR_AFFILIATE_INVOICES_SUCCESS', payload: { users: affiliate_users } });
    }
    return dispatch({ type: 'GET_USERS_FOR_AFFILIATE_INVOICES_SUCCESS', payload: data });

  }).catch((error) => {
    notification.error({
      message: 'GET USERS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USERS_FOR_AFFILIATE_INVOICES_FAILED' });
  });
};

export const setRegenerateInvoiceType = (currentRegenerateInvoiceType) => (dispatch) => {
  dispatch({ type: 'SET_REGENERATE_INVOICE_TYPE', payload: { currentRegenerateInvoiceType } });
};

export const regeneratePreviousMonthInvoices = () => (dispatch, getState) => {
  const { currentRegenerateInvoiceType } = getState().affiliateInvoices;
  dispatch({ type: 'REGENERATE_PREVIOUS_MONTH_AFFILIATE_INVOICES_REQUEST' });
  return axios({
    method: 'POST',
    url: '/api/v2/affiliate_invoices/regenerate_invoices',
    data: {
      invoice_type: currentRegenerateInvoiceType
    }
  })
    .then(({ data }) => {
      const { message, latest_updated_at: latestUpdatedAt } = data || {};

      const isRegenerateInvoice = latestUpdatedAt && moment(latestUpdatedAt).add(1, 'hour') < moment();

      notification.success({
        message: 'REGENERATE PREVIOUS MONTH AFFILIATE INVOICES',
        description: message,
        top: 65
      });

      return dispatch({
        type: 'REGENERATE_PREVIOUS_MONTH_AFFILIATE_INVOICES_SUCCESS',
        payload: { isRegenerateInvoice }
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'REGENERATE PREVIOUS MONTH AFFILIATE INVOICES',
        description: message || error.message,
        top: 65
      });

      return dispatch({ type: 'REGENERATE_PREVIOUS_MONTH_AFFILIATE_INVOICES_FAILED' });
    });
};
