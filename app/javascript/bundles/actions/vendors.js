import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getVendors = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().vendors.pagination;
  const { filters, sortOptions } = getState().vendors;
  dispatch({ type: 'GET_VENDORS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/vendors',
    params: {
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    const { vendors, total_records, categories } = data;

    return dispatch({ type: 'GET_VENDORS_SUCCESS', payload: { vendors, total: total_records, categories } });
  }).catch((error) => {
    notification.error({
      message: 'Get Vendors',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDORS_FAILED' });
  });
};

export const removeVendor = (vendorId) => (dispatch) => {
  dispatch({ type: 'DELETE_VENDOR_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/vendors/${vendorId}`,
  }).then(({ data }) => {
    const { success } = data;
    if (!success) {
      notification.error({
        message: 'Delete Vendors',
        description: 'Unable to delete vendor as it has data associated to it.',
        top: 65
      });
    }

    return dispatch({ type: 'DELETE_VENDOR_SUCCESS' });
  }).catch((error) => {
    notification.error({
      message: 'Delete Vendors',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'DELETE_VENDOR_FAILED' });
  });
};

export const getVendorCategories = () => (dispatch) => {
  dispatch({ type: 'GET_VENDOR_CATEGORIES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/vendors/vendor_categories'
  }).then(({ data }) => {
    const { categories } = data;
    return dispatch({ type: 'GET_VENDOR_CATEGORIES_SUCCESS', payload: { categories } });
  }).catch((error) => {
    notification.error({
      message: 'Get Vendors',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDOR_CATEGORIES_FAILED' });
  });
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_VENDORS', payload: { pageNumber } });
}

export const deleteVendorAddress = (vendorId, addressId) => (dispatch) => {
  dispatch({ type: 'DELETE_VENDOR_ADDRESS', payload: {vendorId, addressId } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_VENDORS', payload: { pageSize } });
}

export const updateVendor = (vendorId, updateObj) => (dispatch) => {
  dispatch({ type: 'UPDATE_VENDORS_REQUEST' });

  console.log('Update Obj: ', updateObj);

  return axios({
    method: 'patch',
    url: `/api/v2/vendors/${vendorId}`,
    params: {
      vendor: updateObj
    }
  }).then(({ data }) => {
    return dispatch({ type: 'UPDATE_VENDORS_SUCCESS' });
  }).catch((error) => {
    notification.error({
      message: 'Get Vendors',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_VENDORS_FAILED' });
  });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().vendors;

  const filterIndex = findIndex(filters, { field: 'keyword' });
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

  dispatch({ type: 'SET_FILTERS_VENDORS', payload: { filters } });
}

export const createVendor = (createObj) => (dispatch) => {
  dispatch({ type: 'CREATE_VENDOR_REQUEST' });

  console.log('Create Obj: ', createObj);

  return axios({
    method: 'post',
    url: `/api/v2/vendors`,
    params: {
      vendor: createObj
    }
  }).then(({ data }) => {
    return dispatch({ type: 'CREATE_VENDOR_SUCCESS' });
  }).catch((error) => {
    notification.error({
      message: 'Get Vendors',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CREATE_VENDOR_FAILED' });
  });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_FOR_VENDORS', payload: { sortOptions } });
}