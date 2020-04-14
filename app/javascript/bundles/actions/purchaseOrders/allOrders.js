import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';


export const getPendingPos = () => (dispatch, getState) => {
    const { pageSize, pageNumber } = getState().pendingPos.pagination;
    const { filters, sortOptions } = getState().pendingPos;
    dispatch({ type: 'GET_PENDING_POS_DETAILS_REQUEST' });
  
    return axios({
      method: 'get',
      url: `/api/v2/pending_pos`,
      params: {
        page: (pageNumber || 1),
        per: (pageSize || 25),
        filters_hash: {
          filters: (filters || []),
          sortOptions: (sortOptions || {})
        }
      }
    }).then(({ data }) => dispatch({ type: 'GET_PENDING_POS_DETAILS_SUCCESS', payload: data })).catch((error) => {
        notification.error({
          message: 'GET PENDING POS DETAILS',
          description: error.message,
          top: 65
        });
  
      return dispatch({ type: 'GET_PENDING_POS_FAILED' });
    });
};
export const updatePendingPos = ({ id, updateObj }) => (dispatch) => {
    dispatch({ type: 'UPDATE_PENDING_POS_REQUEST' });
    return axios({
      method: 'put',
      url: `/api/v2/pending_pos/${id}`,
      params: {
        id,
        pending_po: JSON.stringify({ ...updateObj })
      }
    }).then(({ data }) => {
      const { success, pending_po } = data;

      if (success) {
        return dispatch({ type: 'UPDATE_PENDING_POS_SUCCESS', payload: { pending_po } });
      }
      return dispatch({ type: 'UPDATE_PENDING_POS_FAILED' });
    }).catch((error) => {
      notification.error({
        message: 'UPDATE PENDING POS FAILED',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'UPDATE_PENDING_POS_FAILED' });
    });
  };
  export const setPosStatusFilter = (status) => (dispatch, getState) => {
    const { filters } = getState().pendingPos;
    const filterIndex = findIndex(filters, { field: 'status' });
    if (filterIndex === -1) {
      if (status || status === 0) {
        filters.push({
          field: 'status',
          operator: '=',
          value: status
        });
      }
    } else if (status || status === 0) {
      filters[filterIndex].value = status;
    } else if (!status) {
      filters.splice(filterIndex, 1);
    }
  
    dispatch({ type: 'SET_FILTERS_PENDING_POS_DETAILS', payload: { filters } });
  };
  export const setKeywordFilter = (keyword) => (dispatch, getState) => {
    const { filters } = getState().pendingPos;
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
    dispatch({ type: 'SET_FILTERS_PENDING_POS_DETAILS', payload: { filters } });
  };

  export const setPageNumber = (pageNumber) => (dispatch) => {
    dispatch({ type: 'SET_PAGINATION_PENDING_POS_DETAILS', payload: { pageNumber } });
  };
  
  export const setPageSize = (pageSize) => (dispatch) => {
    dispatch({ type: 'SET_PAGINATION_PENDING_POS_DETAILS', payload: { pageSize } });
  };