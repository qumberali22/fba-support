import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getCurrentUserLocationsItems = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().currentUserInternalStorage.pagination;
  const { filters, sortOptions } = getState().currentUserInternalStorage;
  const filters_hash = {
    filters: (filters || []),
    sortOptions: (sortOptions || {})
  };
  dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_REQUEST' });
  axios({
    method: 'get',
    url: '/api/v2/locations/stored_items_by_user',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash
    }
  }).then(({ data }) => dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_SUCCESS', payload: data }))
    .catch((error) => {
      notification.error({
        top: 80,
        message: 'Error in getCurrentUserLocationsItems',
        description: error.message
      });
      return dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_FAILED' });
    });
};

export const getUserLocations = (userId) => (dispatch) => {
  dispatch({ type: 'GET_CURRENT_USER_LOCATIONS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/locations',
    params: {
      user_id: userId
    }
  }).then(({ data }) => dispatch({ type: 'GET_CURRENT_USER_LOCATIONS_SUCCESS', payload: data })).catch(() => {
    notification.error({
      top: 80,
      message: 'Error in getAllLocations'
    });
    return dispatch({ type: 'GET_CURRENT_USER_LOCATIONS_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_LOCATIONS_FOR_CURRENT', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_LOCATIONS_FOR_CURRENT', payload: { pageSize } });
};

export const setLocationFilter = (locationId) => (dispatch, getState) => {
  const { filters } = getState().currentUserInternalStorage;
  const filterIndex = findIndex(filters, { field: 'location_id' });
  if (filterIndex === -1) {
    if (locationId) {
      filters.push({
        field: 'location_id',
        operator: '=',
        value: locationId
      });
    }
  } else if (locationId) {
    filters[filterIndex].value = locationId;
  } else if (!locationId) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_CURRENT_USER_LOCATIONS', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().currentUserInternalStorage;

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
  dispatch({ type: 'SET_FILTERS_CURRENT_USER_LOCATIONS', payload: { filters } });
};
