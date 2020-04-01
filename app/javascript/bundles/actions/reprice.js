import axios from 'axios';
import { notification } from 'antd';

export const getStrategies = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().Strategies.pagination;
  const { filters, sortOptions } = getState().Strategies;
  const { id } = getState().current_user;
  dispatch({ type: 'GET_STRATEGIES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/repricer/strategies',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      user_id: id,
      filters: (filters || []),
      sortOptions: (sortOptions || {})
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_STRATEGIES_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'Get Strategies',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_STRATEGIES_FAILED' });
  });
};

export const addStrategy = (strategy) => (dispatch, getState) => {
  dispatch({ type: 'ADD_STRATEGY_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/repricer/create_strategy',
    params: {
      strategy
    }
  }).then(({ data }) => {
    if (data.success) {
      dispatch({ type: 'ADD_STRATEGY_SUCCESS', payload: { strategy: data.strategy } });
    } else {
      return dispatch({ type: 'ADD_STRATEGY_FAILED' });
    }
    notification.success({
      message: 'Create Strategy',
      description: 'Strategy has been Created Successfully.',
      top: 65
    });
    return data.success;
  }).catch((error) => {
    notification.error({
      message: 'Get Strategies',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'ADD_STRATEGY_FAILED' });
  });
};

export const updateStrategy = (strategy) => (dispatch, getState) => {
  const { hashToLoad } = getState().Strategies;
  dispatch({ type: 'UPDATE_STRATEGY_REQUEST' });
  return axios({
    method: 'patch',
    url: `/api/v2/repricer/${hashToLoad._id}/update_strategy`,
    params: {
      strategy
    }
  }).then(({ data }) => {
    if (data.success) {
      dispatch({ type: 'UPDATE_STRATEGY_SUCCESS', payload: { strategy: data.strategy } });
    } else {
      return dispatch({ type: 'UPDATE_STRATEGY_FAILED' });
    }
    notification.success({
      message: 'Update Strategy',
      description: 'Strategy has been updated Successfully.',
      top: 65
    });
    return data.success;
  }).catch((error) => {
    notification.error({
      message: 'Update Strategy',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_STRATEGY_FAILED' });
  });
};

export const deleteStrategy = (id) => (dispatch) => {
  dispatch({ type: 'DELETE_STRATEGY_REQUEST' });
  return axios({
    method: 'delete',
    url: `/api/v2/repricer/${id}/delete_strategy`
  }).then(({ data }) => {
    if (data.success) {
      dispatch({ type: 'DELETE_STRATEGY_SUCCESS', payload: { id } });
    } else {
      return dispatch({ type: 'DELETE_STRATEGY_FAILED' });
    }
    notification.success({
      message: 'Delete Strategy',
      description: 'Strategy has been Deleted Successfully.',
      top: 65
    });
    return data.success;
  }).catch((error) => {
    notification.error({
      message: 'Delete Strategy',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'DELETE_STRATEGY_FAILED' });
  });
};

export const getProducts = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().Products.pagination;
  const { filters, sortOptions } = getState().Products;
  dispatch({ type: 'GET_PRODUCTS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/repricer/list_products',
    params: {
      user_id: '5e79a4ea115fe3e9c8fce9ba', // process.env.USER_ID,
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters: (filters || []),
      sortOptions: (sortOptions || {})
    }
  // }).then(({ data }) => dispatch({ type: 'GET_PRODUCTS_SUCCESS', payload: data }))
  }).then(({ data }) => {
    if (data.success) {
      dispatch({ type: 'GET_PRODUCTS_SUCCESS', payload: { totalProducts: data.total_records, products: data.products } });
    } else {
      return dispatch({ type: 'GET_PRODUCTS_FAILED' });
    }
    return data.success;
  }).catch((error) => {
    notification.error({
      message: 'Get Products',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_PRODUCTS_FAILED' });
  });
};

export const updateProduct = ({
  _id,
  costPrice,
  minMaxRule,
  minimumSellPrice,
  maximumSellPrice,
  strategyId,
  active
}) => (dispatch, getState) => {
  const product = {};
  if (costPrice) {
    product.costPrice = costPrice;
  }
  if (minMaxRule) {
    product.minMaxRule = minMaxRule;
  }
  if (minimumSellPrice) {
    product.minimumSellPrice = minimumSellPrice;
  }
  if (maximumSellPrice) {
    product.maximumSellPrice = maximumSellPrice;
  }
  if (strategyId) {
    product.strategyId = strategyId;
  }
  product.active = active || false;
  // console.log({ _id });
  // console.log({ param });

  dispatch({ type: 'UPDATE_PRODUCT_REQUEST' });
  return axios({
    method: 'patch',
    url: `/api/v2/repricer/${_id}/update_product`,
    params: {
      product
    }
  }).then(({ data }) => {
    if (data.success) {
      dispatch({ type: 'UPDATE_PRODUCT_SUCCESS', payload: { product: data.product } });
    } else {
      notification.error({
        message: 'Update Product',
        description: data.error,
        top: 65
      });
      return dispatch({ type: 'UPDATE_PRODUCT_FAILED' });
    }
    notification.success({
      message: 'Update Product',
      description: 'Product has been updated Successfully.',
      top: 65
    });
    return data.success;
  }).catch((error) => {
    notification.error({
      message: 'Update Product',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_PRODUCT_FAILED' });
  });
};

export const getStrategiesForDropdown = () => (dispatch, getState) => {
  const { id } = getState().current_user;
  dispatch({ type: 'GET_STRATEGIES_FOR_DROPDOWN_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/repricer/get_strategies',
    params: {
      user_id: id
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_STRATEGIES_FOR_DROPDOWN_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'Get Strategies For Dropdown',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_STRATEGIES_FOR_DROPDOWN_FAILED' });
  });
};


export const loadHashToAddStrategyForm = (hash) => (dispatch) => {
  dispatch({ type: 'LOAD_HASH_TO_FORM', payload: { hashToLoad: hash } });
};

export const setSelectedItems = (items) => (dispatch) => {
  dispatch({ type: 'SET_SELECTED_ITEMS', payload: { selectedItems: items } });
  // const { isViewing } = getState().Strategies;
  // console.log({ isViewing });
};

export const setViewingFlag = (flag) => (dispatch, getState) => {
  dispatch({ type: 'SET_IS_VIEWING_FLAG', payload: { isViewing: flag } });
  // const { isViewing } = getState().Strategies;
  // console.log({ isViewing });
};

export const setEditStrategy = (flag) => (dispatch) => {
  dispatch({ type: 'SET_EDIT_STRATEGY', payload: { isEditing: flag } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_STRATEGIES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_STRATEGIES', payload: { pageSize, pageNumber: 1 } });
};

export const fetchVendorNames = () => (dispatch, getState) => {
  dispatch({ type: 'GET_VENDOR_NAMES_REQUEST_FOR_SALES' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/vendors',
  }).then(({ data }) => {
    const { message } = data;
    return dispatch({ type: 'GET_VENDOR_NAMES_SUCCESS_FOR_SALES', payload: message });
  }).catch((error) => {
    notification.error({
      message: 'FetchVendorNames',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDOR_NAMES_FAILED_FOR_SALES' });
  });
};

export const setVendorNameFilter = (vendorId) => (dispatch, getState) => {
  const { filters } = getState().sales;
  const filterIndex = findIndex(filters, { field: 'vendor_id' });
  if (filterIndex === -1) {
    if (vendorId) {
      filters.push({
        field: 'vendor_id',
        operator: 'in',
        value: vendorId
      });
    }
  } else {
    if (vendorId) {
      filters[filterIndex].value = vendorId;
    } else if (!vendorId) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().sales;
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

  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters } });
};

export const setGridFilters = (gridfilters) => (dispatch) => {
  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters: gridfilters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_SALES', payload: { sortOptions } });
};
