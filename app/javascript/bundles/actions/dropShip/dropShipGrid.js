import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getDropShips = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().dropShipGrid.pagination;
  const { filters, sortOptions } = getState().dropShipGrid;
  dispatch({ type: 'GET_DROP_SHIPS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/drop_ships',
    params: {
      page_no: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_DROP_SHIPS_SUCCESS', payload: data }))
    .catch((error) => {
      if (axios.isCancel(error)) return;
      notification.error({
        message: 'GET DROP SHIPS',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'GET_DROP_SHIPS_FAILED' });
    });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_DROP_SHIPS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_DROP_SHIPS', payload: { pageSize } });
};

export const setProcessStatusFilter = (status) => (dispatch, getState) => {
  const { filters } = getState().dropShipGrid;
  const filterIndex = findIndex(filters, { field: 'process_status' });
  if (filterIndex === -1) {
    if (status) {
      filters.push({
        field: 'process_status',
        operator: '=',
        value: status
      });
    }
  } else if (status) {
    filters[filterIndex].value = status;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTER_DROP_SHIPS', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().dropShipGrid;
  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: 'like',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTER_DROP_SHIPS', payload: { filters } });
};

export const updateDropShip = ({
  id, field, value, columnName
}) => (dispatch) => {
  dispatch({ type: 'UPDATE_DROP_SHIP_REQUEST' });

  return axios({
    method: 'put',
    url: `/api/v2/drop_ships/${id}`,
    params: {
      drop_ship: {
        [field]: value
      }
    }
  }).then(({ data }) => {
    const { status, message } = data;
    if (status) {
      const { drop_ship_mapping } = data;
      notification.success({
        message: `UPDATE ${columnName || 'DROP SHIP'}`,
        description: message,
        top: 65
      });
      return dispatch({ type: 'UPDATE_DROP_SHIP_SUCCESS', payload: drop_ship_mapping });
    }
    notification.warning({
      message: `UPDATE ${columnName || 'DROP SHIP'}`,
      description: message,
      top: 65
    });
    return dispatch({ type: 'UPDATE_DROP_SHIP_FAILED' });
  })
    .catch((error) => {
      notification.error({
        message: `UPDATE ${columnName || 'DROP SHIP'}`,
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'UPDATE_DROP_SHIP_FAILED' });
    });
};

export const deleteDropShip = (id) => (dispatch) => {
  dispatch({ type: 'REMOVE_DROP_SHIP_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/drop_ships/${id}`
  }).then(({ data }) => {
    const { status, message } = data;
    if (status) {
      notification.success({
        message: 'DELETE DROP SHIP',
        description: message,
        top: 65
      });
      return dispatch({ type: 'REMOVE_DROP_SHIP_SUCCESS' });
    }
    notification.warning({
      message: 'DELETE DROP SHIP',
      description: message,
      top: 65
    });
    return dispatch({ type: 'UPDATE_DROP_SHIP_FAILED' });
  })
    .catch((error) => {
      notification.error({
        message: 'REMOVE DROP SHIP',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'REMOVE_DROP_SHIP_FAILED' });
    });
};

export const getSuppliers = () => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'FETCHING_SUPPLIER_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/supplier/all`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: supplier } = data || {};
      return dispatch({ type: 'FETCHING_SUPPLIER_SUCCESS', payload: { supplier: supplier[0] } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Suppliers FAILED',
      description: error.message || 'Fetching Suppliers Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_SUPPLIER_FALSE' });
    return { error };
  })
}

export const updateSupplier = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATING_SUPPLIER_REQUEST' });
  return axios({
    method: 'PUT',
    data: reqData,
    url: `${process.env.AO_API_URL}/supplier/update-supplier-status`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      return dispatch({ type: 'UPDATING_SUPPLIER_SUCCESS', payload: { success } });
    } else {
      return dispatch({ type: 'UPDATING_SUPPLIER_FAILED', payload: { success } })
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    dispatch({ type: 'UPDATING_SUPPLIER_FAILED', payload: { success: false } });
    return { error };
  });
};
