import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getBase64Image = (imageUrl) => (dispatch) => {
  dispatch({ type: 'GET_BASE_64_IMAGE_FOR_PENDING_PO_INDICES_REQUEST' });
  return axios({
    method: 'get',
    url: imageUrl || '/assets/no-image.png',
    responseType: 'arraybuffer'
  }).then(({ data }) => {
    const base64Image = Buffer.from(data, 'binary').toString('base64');
    return dispatch({ type: 'GET_BASE_64_IMAGE_FOR_PENDING_PO_INDICES_SUCCESS', payload: { base64Image } });
  }).catch(() => dispatch({ type: 'GET_BASE_64_IMAGE_FOR_PENDING_PO_INDICES_FAILED' }));
};

export const getPendingPoIndices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().pendingPoIndices.pagination;
  const { filters, sortOptions } = getState().pendingPoIndices;
  dispatch({ type: 'GET_PENDING_PO_INDICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_PENDING_PO_INDICES_SUCCESS', payload: data })).catch((error) => {
    notification.error({
      message: 'GET PENDING PO INDICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_PENDING_PO_INDICES_FAILED' });
  });
};

export const getVendors = () => (dispatch) => {
  dispatch({ type: 'GET_VENDORS_FOR_PENDING_PO_INDICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices/vendors'
  }).then(({ data }) => {
    const { vendors } = data;
    return dispatch({ type: 'GET_VENDORS_FOR_PENDING_PO_INDICES_SUCCESS', payload: vendors });
  }).catch((error) => {
    notification.error({
      message: 'GET VENDORS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDORS_FOR_PENDING_PO_INDICES_FAILED' });
  });
};

export const updatePendingPoIndices = ({ id, updateObj }) => (dispatch) => {
  dispatch({ type: 'UPDATE_PENDING_PO_INDICES_REQUEST' });
  const pending_po_index = {
    ...updateObj
  }
  console.log("id:", id ,"InActionOBj:", pending_po_index);
  return axios({
    method: 'put',
    url: `/api/v2/pending_po_indices/${id}`,
    params: {
      id,
      pending_po_index
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      return dispatch({ type: 'UPDATE_PENDING_PO_INDICES_ORDER_ID_SUCCESS' });
    }
    return dispatch({ type: 'UPDATE_PENDING_PO_INDICES_ORDER_ID_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE ORDERID FAILED',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_PENDING_PO_INDICES_ORDER_ID_FAILED' });
  });
};

export const setVendorNameFilter = (vendorId) => (dispatch, getState) => {
  const { filters } = getState().pendingPoIndices;
  const filterIndex = findIndex(filters, { field: 'vendor_id' });
  if (filterIndex === -1) {
    if (vendorId) {
      filters.push({
        field: 'vendor_id',
        operator: 'in',
        value: vendorId
      });
    }
  } else if (vendorId) {
    filters[filterIndex].value = vendorId;
  } else if (!vendorId) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_PENDING_PO_INDICES', payload: { filters } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PENDING_PO_INDICES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PENDING_PO_INDICES', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_PENDING_PO_INDICES', payload: { sortOptions } });
};

export const setPoStatusFilter = (status) => (dispatch, getState) => {
  const { filters } = getState().pendingPoIndices;
  const filterIndex = findIndex(filters, { field: 'pending_status' });
  if (filterIndex === -1) {
    if (status || status === 0) {
      filters.push({
        field: 'pending_status',
        operator: '=',
        value: status
      });
    }
  } else if (status || status === 0) {
    filters[filterIndex].value = status;
  } else if (!status) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_PENDING_PO_INDICES', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().pendingPoIndices;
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

  dispatch({ type: 'SET_FILTERS_PENDING_PO_INDICES', payload: { filters } });
};
