import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getWorkers = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().workers.pagination;
  const { filters, sortOptions } = getState().workers;
  dispatch({ type: 'GET_WORKERS_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/warehouses/users',
    params: {
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    const { users, total_records } = data;

    return dispatch({ type: 'GET_WORKERS_SUCCESS', payload: { users, total_records } });
  }).catch((error) => {
    notification.error({
      message: 'Get Users',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_WORKERS_FAILED' });
  });
};

export const createWorker = (createObj) => (dispatch) => {
  dispatch({ type: 'ADD_WORKER_REQUEST' });
  const createObject = {
    ...createObj
  };

  return axios({
    method: 'post',
    url: '/api/v2/warehouses/add_user_to_warehouse',
    data: {
      user: createObject
    }
  }).then(({ data }) => {
    const { success, message } = data;

    if (!success) {
      notification.error({
        message: 'Add User',
        description: message,
        top: 65
      });
      return dispatch({ type: 'ADD_WORKER_FAILED' });
    }

    notification.success({
      message: 'Add User',
      description: (message || 'User added successfully !'),
      top: 65
    });

    return dispatch({ type: 'ADD_WORKER_SUCCESS' });
  }).catch((error) => {
    let errorMessage = error.message;
    if (error.response && error.response.data && error.response.data.message) {
      errorMessage = error.response.data.message || '';
    }

    notification.error({
      message: 'Add User',
      description: errorMessage,
      top: 65
    });
    return dispatch({ type: 'ADD_WORKER_FAILED' });
  });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().workers;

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

  dispatch({ type: 'SET_FILTERS_WORKERS', payload: { filters } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_WORKERS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_WORKERS', payload: { pageSize } });
};

export const deleteWorker = (id) => (dispatch) => {
  dispatch({ type: 'DELETE_WORKERS_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/workers/${id}`
  })
    .then(({ data }) => {
      notification.success({
        message: 'DELETE User',
        description: 'worker deleted successfully',
        top: 65
      });

      dispatch({
        type: 'DELETE User',
        payload: data
      });
    })
    .catch((error) => {
      notification.error({
        message: 'DELETE User',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'DELETE_WORKER_SUCCESS' });
    });
};