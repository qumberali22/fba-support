import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

export const getFailedItemsForFile = (fileId) => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().invalidCatalogs.pagination;
  const { filters, sortOptions } = getState().invalidCatalogs;
  dispatch({ type: 'GET_FAILURE_CATALOGS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/file_uploads/${fileId}/errored`,
    params: {
      filters_hash: {
        pageNumber: (pageNumber || 1),
        limit: (pageSize || 25),
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    console.log('INVALID ITEMS ARE ', data)
    return dispatch({ type: 'GET_FAILURE_CATALOGS_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'Get CATALOGS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_FAILURE_CATALOGS_FAILED' });
  });
};

export const fetchVendorNames = () => (dispatch, getState) => {
  dispatch({ type: 'GET_VENDOR_NAMES_FOR_FAILURE_CATALOGS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/vendors',
  }).then(({ data }) => {
    const { message } = data;
    return dispatch({ type: 'GET_VENDOR_NAMES_FOR_FAILURE_CATALOGS_SUCCESS', payload: message });
  }).catch((error) => {
    notification.error({
      message: 'FetchVendorNames',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDOR_NAMES_FOR_FAILURE_CATALOGS_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_FAILURE_CATALOGS', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_FAILURE_CATALOGS', payload: { pageSize } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().invalidCatalogs;
  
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

  dispatch({ type: 'SET_FILTERS_FOR_FAILURE_CATALOGS', payload: { filters } });
}

export const setGridFilters = (gridfilters) => (dispatch, getState) => {
  const { filters } = getState();
  const keywordFilter = find(filters, { field: 'keyword' });
  if (keywordFilter) {
    gridfilters.push(keywordFilter)
  }
  dispatch({ type: 'SET_FILTERS_FOR_FAILURE_CATALOGS', payload: { filters: gridfilters } });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_FOR_FAILURE_CATALOGS', payload: { sortOptions } });
}
