import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

export const getItemsForVendor = (vendorId) => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().vendorProcessedCatalogs.pagination;
  const { filters, sortOptions } = getState().vendorProcessedCatalogs;
  dispatch({ type: 'GET_ITEMS_FOR_VENDOR_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/file_uploads/${vendorId}/processed`,
    params: {
      filters_hash: {
        pageNumber: (pageNumber || 1),
        limit: (pageSize || 25),
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    console.log('adsdasads', data)
    return dispatch({ type: 'GET_ITEMS_FOR_VENDOR_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET ITEMS FOR VENDOR',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_ITEMS_FOR_VENDOR_FAILED' });
  });
};

export const fetchVendorNames = () => (dispatch, getState) => {
  dispatch({ type: 'GET_VENDOR_NAMES_FOR_VENDOR_PROCESSED_CATALOGS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/vendors',
  }).then(({ data }) => {
    const { message } = data;
    return dispatch({ type: 'GET_VENDOR_NAMES_FOR_VENDOR_PROCESSED_CATALOGS_SUCCESS', payload: message });
  }).catch((error) => {
    notification.error({
      message: 'FetchVendorNames',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDOR_NAMES_FOR_VENDOR_PROCESSED_CATALOGS_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_VENDOR_PROCESSED_CATALOGS_CATALOGS', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_VENDOR_PROCESSED_CATALOGS_CATALOGS', payload: { pageSize } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().vendorProcessedCatalogs;
  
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

  dispatch({ type: 'SET_FILTERS_CATALOGS', payload: { filters } });
}

export const setGridFilters = (gridfilters) => (dispatch, getState) => {
  const { filters } = getState();
  const keywordFilter = find(filters, { field: 'keyword' });
  if (keywordFilter) {
    gridfilters.push(keywordFilter)
  }
  dispatch({ type: 'SET_FILTERS_FOR_VENDOR_PROCESSED_CATALOGS_CATALOGS', payload: { filters: gridfilters } });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_FOR_VENDOR_PROCESSED_CATALOGS_CATALOGS', payload: { sortOptions } });
}
