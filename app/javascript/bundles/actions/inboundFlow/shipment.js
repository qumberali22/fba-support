import axios from 'axios';
// eslint-disable-next-line import/no-extraneous-dependencies
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const setUserFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().inboundFlow;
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

  dispatch({ type: 'SET_FILTERS_SHIPMENT', payload: { filters } });
};

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_SHIPMENT_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_pos/users'
  })
    .then(({ data }) => dispatch({ type: 'GET_USERS_FOR_SHIPMENT_SUCCESS', payload: data }))
    .catch((error) => {
      notification.error({
        message: 'GET USERS FOR CUSTOMER INVOICES',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_USERS_FOR_SHIPMENT_FAILED' });
    });
};

export const getShipments = () => (dispatch, getState) => {
  dispatch({ type: 'GET_SHIPMENT_REQUEST' });

  const { filters, pagination } = getState().inboundFlow;
  const { pageNumber, pageSize } = pagination;

  return axios({
    method: 'get',
    url: '/api/v2/inbound_shipments/getshipmentofstage',
    params: {
      stage_id: 234,
      per_page: pageSize,
      page_num: pageNumber,
      filters_hash: {
        filters
      }
    }
  })
    .then(({ data }) => {
      const { total_records: total, inbound_shipments: shipments } = data;
      dispatch({
        type: 'GET_SHIPMENT_SUCCESS',
        payload: {
          total,
          shipments
        }
      });
    })
    .catch((error) => {
      notification.error({
        message: 'GET CUSTOMER INVOICES',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_SHIPMENT_FAILED' });
    });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_SHIPMENT', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_SHIPMENT', payload: { pageSize } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().inboundFlow;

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

  dispatch({ type: 'SET_FILTERS_CUSTOMER_INVOICES', payload: { filters } });
};

export const setGridFilters = (gridfilters) => (dispatch) => {
  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters: gridfilters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_SHIPMENT', payload: { sortOptions } });
};
