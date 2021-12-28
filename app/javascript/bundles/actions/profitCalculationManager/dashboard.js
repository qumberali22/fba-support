/* eslint-disable import/no-extraneous-dependencies */
import axios from 'axios';
import { notification } from 'antd';
import { findIndex, extend } from 'lodash';
import ReactOnRails from 'react-on-rails';

export const getSkus = (userId) => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().profitCalculationManagerDashboard.pagination;
  const { filters, sortOptions } = getState().profitCalculationManagerDashboard;
  dispatch({ type: 'GET_SKUS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/for_profit_calculation',
    params: {
      user_id: userId,
      filters_hash: {
        pageNumber: (pageNumber || 1),
        limit: (pageSize || 25),
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    const { total: totalRecords, items: skus } = data;
    return dispatch({ type: 'GET_SKUS_SUCCESS', payload: { skus, totalRecords } });
  }).catch((error) => {
    notification.error({
      message: 'GET SKUS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_SKUS_FAILED' });
  });
};

export const skipItemsFromCalculation = (skuIds, isSkip, userId) => (dispatch) => {
  dispatch({ type: 'SKIP_ITEMS_FROM_CALCULATION_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/seller_skus/skip_from_calculation',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    data: {
      user_id: userId,
      seller_sku_ids: skuIds,
      skip_from_calculation: isSkip
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      notification.success({
        message: 'SKIP FROM CALCULATION',
        description: 'selected items updated successfully !',
        top: 65
      });
      return dispatch({ type: 'SKIP_ITEMS_FROM_CALCULATION_SUCCESS' });
    }
    notification.warning({
      message: 'SKIP FROM CALCULATION',
      top: 65
    });
    return dispatch({ type: 'SKIP_ITEMS_FROM_CALCULATION_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'SKIP FROM CALCULATION',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'SKIP_ITEMS_FROM_CALCULATION_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_PROFIT_CALCULATION_MANAGER', payload: { pageNumber } });
};

export const clearSelectedItems = () => (dispatch) => {
  dispatch({ type: 'CLEAR_SELECTED_ITEMS_FOR_PROFIT_CALCULATION_MANAGER' });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_PROFIT_CALCULATION_MANAGER', payload: { pageSize } });
};

export const setSelectedItems = (selectedItems) => (dispatch) => {
  dispatch({ type: 'SET_SELECTED_ITEMS_FOR_PROFIT_CALCULATION_MANAGER', payload: selectedItems });
};

export const setAffiliateManagerId = (affiliate_manager_id) => (dispatch) => {
  dispatch({ type: 'SET_AFFILIATE_ID_FOR_PROFIT_CALCULATION_DASHBOARD', payload: { affiliate_manager_id } });
};

export const setSelectedUser = (value) => (dispatch) => {
  dispatch({
    type: 'SET_SELECTED_USER_FOR_PROFIT_CALCULATION_DASHBOARD',
    payload: value
  });
};

export const getUsers = (isOwner) => (dispatch, getState) => {
  const { affiliate_manager_id } = getState().profitCalculationManagerDashboard;
  dispatch({ type: 'GET_USERS_FOR_PROFIT_CALCULATION_DASHBOARD_REQUEST' });
  let params = {};
  let url = '/api/v2/affiliates/all_affiliates';
  if (affiliate_manager_id || !isOwner) {
    url = '/api/v2/affiliates/affiliate_users'
    extend(params, {
      affiliate_manager_id
    })
  }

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
      return dispatch({ type: 'GET_USERS_FOR_PROFIT_CALCULATION_DASHBOARD_FAILED' });
    }
    if (affiliate_manager_id || !isOwner) {
      const { affiliate_users } = data || {}
      return dispatch({ type: 'GET_USERS_FOR_PROFIT_CALCULATION_DASHBOARD_SUCCESS', payload: { users: affiliate_users } });
    }

    return dispatch({ type: 'GET_USERS_FOR_PROFIT_CALCULATION_DASHBOARD_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET USERS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USERS_FOR_PROFIT_CALCULATION_DASHBOARD_FAILED' });
  });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().profitCalculationManagerDashboard;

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

  dispatch({ type: 'SET_FILTERS_PROFIT_CALCULATION_MANAGER_DASHBOARD', payload: { filters } });
};
