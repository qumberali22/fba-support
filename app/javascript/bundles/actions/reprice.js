import axios from 'axios';
import { notification } from 'antd';

export const getStrategies = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().reprice.pagination;
  const { filters, sortOptions } = getState().reprice;
  dispatch({ type: 'GET_STRATEGIES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/reports/products',
    params: {
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters: (filters || []),
      sortOptions: (sortOptions || {})
    }
  }).then(({ data }) => {
    console.log({ data });
    return dispatch({ type: 'GET_STRATEGIES_SUCCESS', payload: data })
  }).catch((error) => {
    notification.error({
      message: 'Get sales',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_STRATEGIES_FAILED' });
  });
};

export const addStrategy = (strategy) => (dispatch, getState) => {
  // const { pageSize, pageNumber } = getState().reprice.pagination;
  // const { filters, sortOptions } = getState().sales;
  dispatch({ type: 'ADD_STRATEGIES_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/repricer/create_strategy',
    params: {
      strategy
    }
  }).then(({ data }) => {
    console.log({ data });
    if (data.success) {
      dispatch({ type: 'ADD_STRATEGIES_SUCCESS', payload: { strategy: data.strategy } });
    } else {
      return dispatch({ type: 'ADD_STRATEGIES_FAILED' });
    }
    return data.success;
  }).catch((error) => {
    console.log({ error });
    notification.error({
      message: 'Get sales',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'ADD_STRATEGIES_FAILED' });
  });
};

export const getProducts = (startDate, endDate) => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().sales.pagination;
  const { filters, sortOptions } = getState().sales;
  dispatch({ type: 'GET_SALES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/reports/products',
    params: {
      startDate,
      endDate,
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters: (filters || []),
      sortOptions: (sortOptions || {})
    }
  }).then(({ data }) => dispatch({ type: 'GET_SALES_SUCCESS', payload: data }))
    .catch((error) => {
      notification.error({
        message: 'Get sales',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_SALES_FAILED' });
    });
};

export const setSelectedItems = (items) => (dispatch) => {
  dispatch({ type: 'SET_SELECTED_ITEMS', payload: { selectedItems: items } });
  // const { isViewing } = getState().reprice;
  // console.log({ isViewing });
};

export const setViewingFlag = (flag) => (dispatch, getState) => {
  dispatch({ type: 'SET_IS_VIEWING_FLAG', payload: { isViewing: flag } });
  // const { isViewing } = getState().reprice;
  // console.log({ isViewing });
};

export const setEditStrategy = (flag) => (dispatch, getState) => {
  dispatch({ type: 'SET_EDIT_STRATEGY', payload: { isEditing: flag } });
  // const { isEditing } = getState().reprice;
  // console.log({ isEditing });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_STRATEGIES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_STRATEGIES', payload: { pageSize, pageNumber: 1 } });
};


export const fetchVendorNames = () => (dispatch, getState) => {
  dispatch({ type: 'GET_VENDOR_NAMES_REQUEST_FOR_SALES' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/vendors',
  }).then(({ data }) => {
    const { message } = data;
    return dispatch({ type: 'GET_VENDOR_NAMES_SUCCESS_FOR_SALES', payload: message });
  }).catch((error) => {
    notification.error({
      message: 'FetchVendorNames',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDOR_NAMES_FAILED_FOR_SALES' });
  });
};

export const setVendorNameFilter = (vendorId) => (dispatch, getState) => {
  const { filters } = getState().sales;
  const filterIndex = findIndex(filters, { field: 'vendor_id' });
  if (filterIndex === -1) {
    if (vendorId) {
      filters.push({
        field: 'vendor_id',
        operator: 'in',
        value: vendorId
      });
    }
  } else {
    if (vendorId) {
      filters[filterIndex].value = vendorId;
    } else if (!vendorId) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().sales;
  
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

  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters } });
};

export const setGridFilters = (gridfilters) => (dispatch) => {
  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters: gridfilters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_SALES', payload: { sortOptions } });
};
