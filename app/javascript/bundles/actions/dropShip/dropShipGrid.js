import axios from 'axios';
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
  }).then(({ data }) => dispatch({ type: 'GET_DROP_SHIPS_SUCCESS', payload: data })).catch((error) => {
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

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_FOR_DROP_SHIPS', payload: { sortOptions } });
};
