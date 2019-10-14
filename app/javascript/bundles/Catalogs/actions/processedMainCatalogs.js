import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

export const wipeCleanAllVendorItems = (vendorId) => (dispatch, getState) => {
  dispatch({ type: 'WIPE_CLEAN_REQUEST' });
  return axios({
    method: 'post',
    url: `/api/v2/vendor_items/${vendorId}/wipe_clean`
  }).then(({ data }) => {
    return dispatch({ type: 'WIPE_CLEAN_SUCCESS', payload: data });
  }).catch((error) => {
    return dispatch({ type: 'WIPE_CLEAN_FAILED' });
  });
}

export const clearUpdatedRow = () => (dispatch) => {
  dispatch({ type: 'CLEAR_UPDATED_ROW' });
}

export const updateListingsData = (vendorItemId, field, value) => (dispatch, getState) => {
  dispatch({ type: 'GET_UPDATE_LISTINGS_DATA_REQUEST' });
  
  return axios({
    method: 'post',
    url: `/api/v2/vendor_items/update_columns`,
    params: {
      vendorItemId,
      field,
      value
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success){
      return dispatch({ type: 'GET_UPDATE_LISTINGS_DATA_SUCCESS', payload: data });
    }
    return dispatch({ type: 'GET_UPDATE_LISTINGS_DATA_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE LISTINGS DATA',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_UPDATE_LISTINGS_DATA_FAILED' });
  });
}

export const getProfitData = (vendorId) => (dispatch, getState) => {
  dispatch({ type: 'GET_PROFIT_DATA_REQUEST' });
  
  return axios({
    method: 'get',
    url: `/api/v2/vendor_items/${vendorId}/profitable`,
  }).then(({ data }) => {
    return dispatch({ type: 'GET_PROFIT_DATA_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET PROFIT DATA',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_PROFIT_DATA_FAILED' });
  });
}

export const clearProfitData = () => (dispatch) => {
  dispatch({ type: 'CLEAR_PROFIT_DATA' });
}

export const setVendorNameFilter = (vendorId) => (dispatch, getState) => {
  const { filters } = getState().processedCatalogs;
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

  dispatch({ type: 'SET_FILTERS_FOR_ALL_CATALOGS', payload: { filters } });
}

export const getAllCatalogs = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().processedCatalogs.pagination;
  const { filters, sortOptions } = getState().processedCatalogs;
  dispatch({ type: 'GET_ALL_PROCESSED_CATALOGS_REQUEST' });
  
  return axios({
    method: 'get',
    url: '/api/v2/vendor_items',
    params: {
      filters_hash: {
        pageNumber: (pageNumber || 1),
        limit: (pageSize || 25),
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_ALL_PROCESSED_CATALOGS_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET PROCESSED CATALOGS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_ALL_PROCESSED_CATALOGS_FAILED' });
  });
};

export const fetchVendorNames = () => (dispatch, getState) => {
  dispatch({ type: 'GET_VENDOR_NAMES_ALL_CATALOGS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/vendors',
  }).then(({ data }) => {
    const { message } = data;
    return dispatch({ type: 'GET_VENDOR_NAMES_ALL_CATALOGS_SUCCESS', payload: message });
  }).catch((error) => {
    notification['error']({
      message: 'FetchVendorNames',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDOR_NAMES_ALL_CATALOGS_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_ALL_CATALOGS', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_ALL_CATALOGS', payload: { pageSize } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().processedCatalogs;
  
  const filterIndex = findIndex(filters, { field: 'search_term'  });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'search_term',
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

  dispatch({ type: 'SET_FILTERS_FOR_ALL_CATALOGS', payload: { filters } });
}

export const setGridFilters = (gridfilters) => (dispatch, getState) => {
  const { filters } = getState();
  const keywordFilter = find(filters, { field: 'keyword' });
  if (keywordFilter) {
    gridfilters.push(keywordFilter);
  }
  dispatch({ type: 'SET_FILTERS_FOR_ALL_CATALOGS', payload: { filters: gridfilters } });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_FOR_ALL_CATALOGS', payload: { sortOptions } });
}
