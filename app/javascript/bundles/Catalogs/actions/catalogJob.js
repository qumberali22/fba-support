import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';
import AWS from 'aws-sdk';

export const getProducts = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().catalogJobs.pagination;
  const { filters, sortOptions } = getState().catalogJobs;
  dispatch({ type: 'GET_CATALOG_JOBS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus',
    params: {
      filters_hash: {
        pageNumber: (pageNumber || 1),
        limit: (pageSize || 25),
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    console.log({data});
    return dispatch({ type: 'GET_CATALOG_JOBS_SUCCESS', payload: data });
  }).catch((error) => {
    notification['error']({
      message: 'Get CATALOG_JOBS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_CATALOG_JOBS_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_CATALOG_JOBS', payload: { pageNumber } });
}

export const saveFileName = (fileName) => (dispatch) => {
  dispatch({ type: 'SET_FILE_NAME_FOR_DESCRIPTION', payload: { fileName } });
}

export const fetchVendorNames = () => (dispatch, getState) => {
  dispatch({ type: 'GET_VENDOR_NAMES_REQUEST_FOR_CATALOG_JOBS' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/vendors',
  }).then(({ data }) => {
    const { message } = data;
    return dispatch({ type: 'GET_VENDOR_NAMES_SUCCESS_FOR_CATALOG_JOBS', payload: message });
  }).catch((error) => {
    notification['error']({
      message: 'FetchVendorNames',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDOR_NAMES_FAILED_FOR_CATALOG_JOBS' });
  });
};

export const saveFileNameAndVendorId = (fileName, vendorId) => (dispatch, getState) => {
  dispatch({ type: 'SAVE_FILENAME_AND_VENDORID_REQUEST' });

  return axios({
    method: 'post',
    url: 'api/v2/file_uploads/initiate_file_processing',
    params: {
      file_name: fileName,
      vendor_id: vendorId
    }
  }).then(({ data }) => {
    return dispatch({ type: 'SAVE_FILENAME_AND_VENDORID_SUCCESS' });
  }).catch((error) => {
    return dispatch({ type: 'SAVE_FILENAME_AND_VENDORID_FAILED' });
  });
}

export const importProducts = products => (dispatch, getState) => {
  dispatch({ type: 'IMPORT_PRODUCTS_REQUEST' });

  const { data, uniqueId } = products;
  const json = JSON.stringify(data);
  console.log({json});
  return axios({
    method: 'get',
    url: '/api/v2/file_uploads/presiged_url',
    params: {
      file_name: uniqueId
    }
  }).then(({ data }) => {
    console.log({data});
    const { url } = data;
    const signedRequest = url;
    const options = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    return axios.put(signedRequest,json,options)
    .then(result => {
      console.log({result});
      return dispatch({ type: 'IMPORT_PRODUCTS_SUCCESS' });
    })
  }).catch((error) => {
    return dispatch({ type: 'IMPORT_PRODUCTS_FAILED' });
  });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_CATALOG_JOBS', payload: { pageSize } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().catalogJobs;
  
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

  dispatch({ type: 'SET_FILTERS_CATALOG_JOBS', payload: { filters } });
}

export const setGridFilters = (gridfilters) => (dispatch, getState) => {
  const { filters } = getState();
  const keywordFilter = find(filters, { field: 'keyword' });
  if (keywordFilter) {
    gridfilters.push(keywordFilter)
  }
  dispatch({ type: 'SET_FILTERS_CATALOG_JOBS', payload: { filters: gridfilters } });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_CATALOG_JOBS', payload: { sortOptions } });
}
