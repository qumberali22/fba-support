import axios from 'axios';
// eslint-disable-next-line import/no-extraneous-dependencies
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const setUserFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().shipments;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: 'in',
        value: userId
      });
    }
  } else if (userId) {
    filters[filterIndex].value = userId;
  } else if (!userId) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_SHIPMENTS', payload: { filters } });
};

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_SHIPMENTS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/transport_plans/users'
  }).then(({ data }) => dispatch({ type: 'GET_USERS_FOR_SHIPMENTS_SUCCESS', payload: data })).catch((error) => {
    notification.error({
      message: 'GET USERS FOR CUSTOMER INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_USERS_FOR_SHIPMENTS_FAILED' });
  });
};

export const getShipments = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().shipments.pagination;
  const { filters, sortOptions } = getState().shipments;
  dispatch({ type: 'GET_SHIPMENTS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/transport_plans',
    params: {
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  })
    .then(({
      data: {
        inbound_shipments: inboundShipments,
        total
      }
    }) => {
      dispatch({
        type: 'GET_SHIPMENTS_SUCCESS',
        payload: { inboundShipments, total }
      });
    })
    .catch((error) => {
      notification.error({
        message: 'GET CUSTOMER INVOICES',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_SHIPMENTS_FAILED' });
    });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_SHIPMENTS', payload: { pageNumber } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().shipments;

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
  dispatch({ type: 'SET_FILTERS_SHIPMENTS', payload: { filters } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_SHIPMENTS', payload: { pageSize } });
};

export const setGridFilters = (gridfilters) => (dispatch) => {
  dispatch({ type: 'SET_FILTERS_SHIPMENTS', payload: { filters: gridfilters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_SHIPMENTS', payload: { sortOptions } });
};

export const getShipmentsStatus = () => (dispatch) => {
  dispatch({ type: 'GET_SHIPMENTS_STATUS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/transport_plans/shipment_statuses'
  })
    .then(({ data }) => {
      dispatch({
        type: 'GET_SHIPMENTS_STATUS_SUCCESS',
        payload: data
      });
    })
    .catch((error) => {
      notification.error({
        message: 'GET SHIPMENTS STATUS',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_SHIPMENTS_STATUS_FAILED' });
    });
};

export const setStatusFilter = (status) => (dispatch, getState) => {
  let { filters } = getState().shipments;
  const filterIndex = findIndex(filters, { field: 'shipment_status' });
  if (filterIndex === -1) {
    if (status) {
      filters.push({
        field: 'shipment_status',
        operator: 'in',
        value: status
      });
    }
  } else if (status) {
    if (status === 'SHOW ALL') {
      filters = filters.filter((filterValue, index) => index !== filterIndex);
    } else {
      filters[filterIndex].value = status;
    }
  } else if (!status) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_SHIPMENTS', payload: { filters } });
};

export const deleteShipment = (id) => (dispatch) => {
  dispatch({ type: 'DELETE_SHIPMENTS_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/transport_plans/${id}/delete_from_amazon`
  })
    .then(({ data }) => {
      notification.success({
        message: 'DELETE SHIPMENTS',
        description: 'Shipment deleted successfully',
        top: 65
      });

      dispatch({
        type: 'DELETE_SHIPMENTS_SUCCESS',
        payload: data
      });
    })
    .catch((error) => {
      notification.error({
        message: 'DELETE SHIPMENTS',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'DELETE_SHIPMENTS_FAILED' });
    });
};

export const exportShipmentsForExpiryDates = (shipment_id) => (dispatch) => {

  dispatch({ type: 'EXPORT_SHIPMENTS_FOR_EXPIRY_DATES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/inbound_shipments/export_for_expiry_dates',
    params: {
      shipment_id
    }
  }).then(({ data }) => {
    const { file_path: filePath } = data || {};
    if (filePath) {
      notification.success({
        message: 'EXPORT FOR EXPIRY DATES',
        description: 'File exported successfully !',
        top: 65
      });
      return dispatch({ type: 'EXPORT_SHIPMENTS_FOR_EXPIRY_DATES_SUCCESS', payload: filePath });
    }
    notification.warning({
      message: 'EXPORT FOR EXPIRY DATES',
      description: 'File path is invalid',
      top: 65
    });
    return dispatch({ type: 'EXPORT_SHIPMENTS_FOR_EXPIRY_DATES_FAILED' });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'EXPORT FOR EXPIRY DATES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'EXPORT_SHIPMENTS_FOR_EXPIRY_DATES_FAILED' });
  });
};

export const setFBAFilter = (isOnFBA) => (dispatch, getState) => {
  const { filters } = getState().shipments;
  const filterIndex = findIndex(filters, { field: 'created_on_fba' });
  if (filterIndex === -1) {
    if (isOnFBA) {
      filters.push({
        field: 'created_on_fba',
        operator: 'equal',
        value: isOnFBA
      });
    }
  } else if (isOnFBA) {
    filters[filterIndex].value = isOnFBA;
  } else if (!isOnFBA) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_SHIPMENTS', payload: { filters } });
};
