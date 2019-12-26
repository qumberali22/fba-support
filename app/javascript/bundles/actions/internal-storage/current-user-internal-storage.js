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

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_LOCATIONS_FOR_CURRENT', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_LOCATIONS_FOR_CURRENT', payload: { pageSize } });
};
