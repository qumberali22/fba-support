import axios from 'axios';
import { findIndex, find } from 'lodash';

export const getSkusForTrackingID = (trackingID) => (dispatch, getState) => {
  // dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_DETAILS_REQUEST' });

  axios({
    method: 'get',
    url: '/api/v2/fba_removal_shipments/by_tracking_id',
    params: {
      tracking_id: trackingID
    }
  }).then(({ data }) => {
    console.log({data});
    // return dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_DETAILS_SUCCESS', payload: data });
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
