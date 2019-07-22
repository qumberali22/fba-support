import axios from 'axios';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

export const getProducts = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().products.pagination;
  const { filters, sortOptions } = getState().products;
  dispatch({ type: 'GET_PRODUCTS_REQUEST' });

  axios({
    method: 'get',
    url: '/api/v2/seller_skus',
    params: {
      filters_hash: {
        pageNumber: (pageNumber || 1),
        limit: (pageSize || 25),
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_PRODUCTS_SUCCESS', payload: data });
  }).catch((error) => {
    notification['error']({
      message: 'Get Products',
      description: error.message,
    });

    dispatch({ type: 'GET_PRODUCTS_FAILED' });
  });
};

export const getAggregateDataForProducts = () => (dispatch, getState) => {
  const { filters } = getState().products;
  dispatch({ type: 'GET_AGGREGATE_DATA_REQUEST' });

  axios({
    method: 'get',
    url: '/api/v2/seller_skus/aggregate_records',
    params: {
      filters_hash: {
        filters: (filters || [])
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_AGGREGATE_DATA_SUCCESS', payload: data });
  }).catch((error) => {
    notification['error']({
      message: 'Get aggregate data for products',
      description: error.message,
    });

    dispatch({ type: 'GET_AGGREGATE_DATA_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PRODUCTS', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PRODUCTS', payload: { pageSize } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().products;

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

  dispatch({ type: 'SET_FILTERS_PRODUCTS', payload: { filters } });
}

export const setGridFilters = (gridfilters) => (dispatch, getState) => {
  const { filters } = getState().products;
  const keywordFilter = find(filters, { field: 'keyword' });
  if (keywordFilter) {
    gridfilters.push(keywordFilter)
  }

  dispatch({ type: 'SET_FILTERS_PRODUCTS', payload: { filters: gridfilters } });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_PRODUCTS', payload: { sortOptions } });
}
