import axios from 'axios';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

export const getFbaremovalshipments = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().fbaremovalshipments.pagination;
  const { filters, sortOptions } = getState().fbaremovalshipments;
  dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_REQUEST' });

  axios({
    method: 'get',
    url: '/api/v2/fba_removal_shipments/get_records',
    params: {
      filters_hash: {
        pageNumber: (pageNumber || 1),
        limit: (pageSize || 25),
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_SUCCESS', payload: data });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FBA_REMOVAL_SHIPMENTS', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FBA_REMOVAL_SHIPMENTS', payload: { pageSize } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().fbaremovalshipments;

  const filterIndex = findIndex(filters, { field: 'keyword'  });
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

  dispatch({ type: 'SET_FILTERS_FBA_REMOVAL_SHIPMENTS', payload: { filters } });
}

export const setGridFilters = (gridfilters) => (dispatch, getState) => {
  const { filters } = getState().fbaremovalshipments;
  const keywordFilter = find(filters, { field: 'keyword' });
  if (keywordFilter) {
    gridfilters.push(keywordFilter)
  }

  dispatch({ type: 'SET_FILTERS_FBA_REMOVAL_SHIPMENTS', payload: { filters: gridfilters } });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_FBA_REMOVAL_SHIPMENTS', payload: { sortOptions } });
}

export const getRemovalShipment = (trackingId) => (dispatch, getState) => {
  dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_1_REQUEST' });

  axios({
    method: 'get',
    url: `/api/v2/fba_removal_shipments/${trackingId}`,
  }).then(({ data }) => {
    const { removal_shipment } = data;
    if (removal_shipment.length) {
      return dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_1_SUCCESS', payload: removal_shipment[0] });
    } else {
      notification['error']({
        placement: 'bottomRight',
        message: 'Search Removal Shipment',
        description: 'No shipment found !!!',
        top: 65
      });

      return dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_1_SUCCESS' });
    }

  });
}
