import axios from 'axios';
import { notification } from 'antd';
import { findIndex } from 'lodash';
import moment from 'moment';

export const getStrategies = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().Strategies.pagination;
  const { filters, sortOptions } = getState().Strategies;
  const { id: USER_ID } = getState().currentUser;
  dispatch({ type: 'GET_STRATEGIES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/repricer/strategies',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      user_id: USER_ID,
      filters: (filters || {}),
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

export const getStrategy = (strategyId) => (dispatch, getState) => {
  const { id: USER_ID } = getState().currentUser;
  dispatch({ type: 'GET_STRATEGY_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/repricer/get_strategy',
    params: {
      user_id: USER_ID,
      _id: strategyId
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_STRATEGY_SUCCESS', payload: { hashToLoad: data.strategy } });
  }).catch((error) => {
    notification.error({
      message: 'Get Strategies',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_STRATEGY_FAILED' });
  });
};

export const getProduct = (strategyId) => (dispatch, getState) => {
  const { id: USER_ID } = getState().currentUser;
  dispatch({ type: 'GET_PRODUCT_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/repricer/get_product',
    params: {
      user_id: USER_ID
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_PRODUCT_SUCCESS', payload: { productForMinMaxPricing: data.product } });
  }).catch((error) => {
    notification.error({
      message: 'Get Product',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_PRODUCT_FAILED' });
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
    const { success, error, strategy } = data;
    if (success) {
      notification.success({
        message: 'Create Strategy',
        description: 'Strategy has been Created Successfully.',
        top: 65
      });

      return dispatch({ type: 'ADD_STRATEGY_SUCCESS', payload: { strategy } });
    }

    notification.error({
      message: 'Create Strategy',
      description: error,
      top: 65
    });

    return dispatch({ type: 'ADD_STRATEGY_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Create Strategy',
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
    const { success, strategy, error } = data;
    if (success) {
      notification.success({
        message: 'Update Strategy',
        description: 'Strategy has been updated Successfully.',
        top: 65
      });

      return dispatch({ type: 'UPDATE_STRATEGY_SUCCESS', payload: { strategy } });
    }

    notification.error({
      message: 'Update Strategy',
      description: error,
      top: 65
    });

    return dispatch({ type: 'UPDATE_STRATEGY_FAILED' });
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
    const { success, error } = data;
    if (success) {
      notification.success({
        message: 'Delete Strategy',
        description: 'Strategy has been Deleted Successfully.',
        top: 65
      });

      return dispatch({ type: 'DELETE_STRATEGY_SUCCESS', payload: { id } });
    }

    notification.error({
      message: 'Delete Strategy',
      description: error,
      top: 65
    });

    return dispatch({ type: 'DELETE_STRATEGY_FAILED' });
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
  const { id: USER_ID } = getState().currentUser;
  dispatch({ type: 'GET_PRODUCTS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/repricer/list_products',
    params: {
      user_id: USER_ID,
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters: JSON.stringify(filters),
      sortOptions: (sortOptions || {})
    }
  }).then(({ data }) => {
    const { success, error } = data;
    if (success) {
      return dispatch({ type: 'GET_PRODUCTS_SUCCESS', payload: {
        totalProducts: data.total_records,
        products: data.products,
        strategies: data.strategies,
        allExistingProducts: data.allExistingProducts
      } });
    }

    notification.error({
      message: 'Get Products',
      description: error,
      top: 65
    });

    return dispatch({ type: 'GET_PRODUCTS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Get Products',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_PRODUCTS_FAILED' });
  });
};

export const getDailyHistoriesGraphData = (startDate, endDate) => (dispatch, getState) => {
  const { id } = getState().currentUser;
  dispatch({ type: 'GET_DAILY_HISTORY_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/repricer/get_daily_histories',
    params: {
      user_id: id,
      startDate,
      endDate
    }
  }).then(({ data }) => {
    const { success, error } = data;
    if (success) {
      return dispatch({ type: 'GET_DAILY_HISTORY_SUCCESS', payload: { graphData: data.dailyHistories } });
    }

    notification.error({
      message: 'Get Daily History',
      description: error,
      top: 65
    });

    return dispatch({ type: 'GET_DAILY_HISTORY_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Get Daily History',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_DAILY_HISTORY_FAILED' });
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
  if (active !== undefined) {
    product.active = active;
  }

  dispatch({ type: 'UPDATE_PRODUCT_REQUEST' });
  return axios({
    method: 'patch',
    url: `/api/v2/repricer/${_id}/update_product`,
    params: {
      product
    }
  }).then(({ data }) => {
    const { success, error, product } = data;
    if (success) {
      notification.success({
        message: 'Update Product',
        description: 'Product has been updated Successfully.',
        top: 65
      });

      return dispatch({ type: 'UPDATE_PRODUCT_SUCCESS', payload: { product } });
    }
    notification.error({
      message: 'Update Product',
      description: error,
      top: 65
    });

    return dispatch({ type: 'UPDATE_PRODUCT_FAILED' });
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
  const { id: USER_ID } = getState().currentUser;

  dispatch({ type: 'GET_STRATEGIES_FOR_DROPDOWN_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/repricer/get_strategies',
    params: {
      user_id: USER_ID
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

export const getPriceHistories = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().History.pagination;
  const { filters, sortOptions } = getState().History;
  const { id: USER_ID } = getState().currentUser;
  dispatch({ type: 'GET_PRICE_HISTORY_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/repricer/list_price_history',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      user_id: USER_ID,
      filters: (filters || {}),
      sortOptions: (sortOptions || {})
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_PRICE_HISTORY_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'Get Price Histories',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_PRICE_HISTORY_FAILED' });
  });
};

export const getRepricerStatus = () => (dispatch, getState) => {
  dispatch({ type: 'GET_REPRICER_STATUS_REQUEST' });
  const { _id } = getState().currentUser;

  return axios({
    method: 'get',
    url: '/api/v2/repricer/get_repricer_status',
    params: {
      _id
    }
  }).then(({ data }) => {
    const { success, error, user } = data;
    if (success) {
      return dispatch({ type: 'GET_REPRICER_STATUS_SUCCESS', payload: user });
    }

    notification.error({
      message: 'Get Repricer Status',
      description: error,
      top: 65
    });

    return dispatch({ type: 'GET_REPRICER_STATUS_FAILED' });
  }).catch((error) => {
    return dispatch({ type: 'GET_REPRICER_STATUS_FAILED' });
  });
};

export const isDataSynced = () => (dispatch, getState) => {
  dispatch({ type: 'GET_DATA_SYNCED_FLAG_REQUEST' });
  const { id } = getState().currentUser;

  return axios({
    method: 'get',
    url: '/api/v2/repricer/is_data_synced',
    params: {
      _id: id
    }
  }).then(({ data }) => {
    const { success, error, dataSynced } = data;
    if (success) {
      return dispatch({ type: 'GET_DATA_SYNCED_FLAG_SUCCESS', payload: { dataSynced } });
    }

    if (id !== 5) {
      window.open('/react/reprice/settings', '_self');

      notification.error({
        message: 'Repricer',
        description: error,
        top: 65
      });
      return dispatch({ type: 'GET_DATA_SYNCED_FLAG_FAILED' });
    }

    return dispatch({ type: 'GET_DATA_SYNCED_FLAG_SUCCESS', payload: { dataSynced: true } });
  }).catch((error) => {
    return dispatch({ type: 'GET_DATA_SYNCED_FLAG_FAILED' });
  });
};

export const isDataSyncedForSettingPage = () => (dispatch, getState) => {
  dispatch({ type: 'GET_DATA_SYNCED_FLAG_REQUEST' });
  const { _id } = getState().currentUser;

  return axios({
    method: 'get',
    url: '/api/v2/repricer/is_data_synced',
    params: {
      _id
    }
  }).then(({ data }) => {
    const { success, error, dataSynced } = data;
    if (success) {
      return dispatch({ type: 'GET_DATA_SYNCED_FLAG_SUCCESS', payload: { dataSynced } });
    }

    notification.error({
      message: 'Repricer',
      description: error,
      top: 65
    });

    return dispatch({ type: 'GET_DATA_SYNCED_FLAG_FAILED' });
  }).catch((error) => {
    return dispatch({ type: 'GET_DATA_SYNCED_FLAG_FAILED' });
  });
};

export const enableRepricer = (user) => (dispatch) => {
  dispatch({ type: 'ENABLE_REPRICER_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/repricer/subscribe_repricer',
    params: {
      user
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      notification.success({
        message: 'Enable Repricer',
        description: 'Repricer has been Enabled Successfully.',
        top: 65
      });

      return dispatch({ type: 'ENABLE_REPRICER_SUCCESS' });
    }

    const { error } = data;
    notification.error({
      message: 'Enable Repricer',
      description: error,
      top: 65
    });

    return dispatch({ type: 'ENABLE_REPRICER_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Enable Repricer',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'ENABLE_REPRICER_FAILED' });
  });
};

export const setRepricerMode = (_id, mode) => (dispatch) => {
  dispatch({ type: 'SET_REPRICER_MODE_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/repricer/set_repricer_mode',
    params: {
      repricer: {
        _id,
        mode
      }
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      notification.success({
        message: 'Repricer Mode',
        description: 'Repricer Mode has been Changed Successfully.',
        top: 65
      });

      return dispatch({ type: 'SET_REPRICER_MODE_SUCCESS', payload: { isRepricerLive: (mode ==='live') } });
    }

    const { error } = data;
    notification.error({
      message: 'Repricer Mode',
      description: error,
      top: 65
    });

    return dispatch({ type: 'SET_REPRICER_MODE_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Repricer Mode',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'ENABLE_REPRICER_FAILED' });
  });
};

export const assignStrategy = (strategyId, productsList) => (dispatch) => {
  dispatch({ type: 'ASSIGN_STRATEGY_REQUEST' });
  console.log({ strategyId, productsList });

  return axios({
    method: 'post',
    url: '/api/v2/repricer/assign_strategy',
    params: {
      repricer: {
        strategyId,
        productsList
      }
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      notification.success({
        message: 'Assign Strategy',
        description: 'Strategy Mode has been assigned Successfully.',
        top: 65
      });

      return dispatch({ type: 'ASSIGN_STRATEGY_SUCCESS' });
    }

    const { error } = data;
    notification.error({
      message: 'Assign Strategy',
      description: error,
      top: 65
    });

    return dispatch({ type: 'ASSIGN_STRATEGY_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Assign Strategy',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'ENABLE_REPRICER_FAILED' });
  });
};

export const disableRepricer = () => (dispatch, getState) => {
  dispatch({ type: 'DISABLE_REPRICER_REQUEST' });
  const { _id } = getState().currentUser;

  return axios({
    method: 'delete',
    url: `/api/v2/repricer/${_id}/unsubscribe_repricer`
  }).then(({ data }) => {
    const { success, error } = data;
    if (success) {
      notification.success({
        message: 'Disable Repricer',
        description: 'Repricer has been Disabled Successfully.',
        top: 65
      });

      return dispatch({ type: 'DISABLE_REPRICER_SUCCESS' });
    }

    notification.error({
      message: 'Disable Repricer',
      description: error,
      top: 65
    });

    return dispatch({ type: 'DISABLE_REPRICER_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Disable Repricer',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'DISABLE_REPRICER_FAILED' });
  });
};

export const loadHashToAddStrategyForm = (hash) => (dispatch) => {
  dispatch({ type: 'LOAD_HASH_TO_FORM', payload: { hashToLoad: hash } });
};

export const setSelectedItems = (items) => (dispatch) => {
  dispatch({ type: 'SET_SELECTED_ITEMS', payload: { selectedItems: items } });
};

export const setViewingFlag = (flag) => (dispatch, getState) => {
  dispatch({ type: 'SET_IS_VIEWING_FLAG', payload: { isViewing: flag } });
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

export const setProductsPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PRODUCTS', payload: { pageNumber } });
};

export const setProductsPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PRODUCTS', payload: { pageSize, pageNumber: 1 } });
};

export const setHistoryPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_HISTORY_PAGINATION', payload: { pageNumber } });
};

export const setHistoryPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_HISTORY_PAGINATION', payload: { pageSize, pageNumber: 1 } });
};


export const setGridFilters = (gridfilters) => (dispatch) => {
  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters: gridfilters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_SALES', payload: { sortOptions } });
};

export const setProductsKeywordFilter = (key) => (dispatch, getState) => {
  const { filters } = getState().Products;
  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1 && key) {
    filters.push({
      field: 'keyword',
      operator: 'contains',
      value: key
    });
  } else if (key) {
    filters[filterIndex].value = key;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_KEYWORD_FILTER_FOR_PRODUCTS', payload: { filters } });
};

export const setStrategyFilter = (key) => (dispatch, getState) => {
  const { filters } = getState().Products;
  const filterIndex = findIndex(filters, { field: 'strategy' });
  if (filterIndex === -1 && key) {
    filters.push({
      field: 'strategy',
      operator: '=',
      value: key
    });
  } else if (key) {
    filters[filterIndex].value = key;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_KEYWORD_FILTER_FOR_PRODUCTS', payload: { filters } });
};

export const setRepriceFilter = (key) => (dispatch, getState) => {
  const { filters } = getState().Products;
  const filterIndex = findIndex(filters, { field: 'reprice' });
  if (filterIndex === -1 && key) {
    filters.push({
      field: 'reprice',
      operator: '=',
      value: key
    });
  } else if (key) {
    filters[filterIndex].value = key;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_KEYWORD_FILTER_FOR_PRODUCTS', payload: { filters } });
};

export const setStatusFilter = (key) => (dispatch, getState) => {
  const { filters } = getState().Products;
  const filterIndex = findIndex(filters, { field: 'status' });
  if (filterIndex === -1 && key) {
    filters.push({
      field: 'status',
      operator: '=',
      value: key
    });
  } else if (key) {
    filters[filterIndex].value = key;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_KEYWORD_FILTER_FOR_PRODUCTS', payload: { filters } });
}

export const setFilter = ({ field, value, operator }) => (dispatch, getState) => {
  const { filters } = getState().Products;
  const filterIndex = findIndex(filters, { field });

  if (filterIndex === -1 && value) filters.push({ field, operator, value });
  else if (value) filters[filterIndex].value = value;
  else filters.splice(filterIndex, 1);

  dispatch({ type: 'SET_KEYWORD_FILTER_FOR_PRODUCTS', payload: { filters } });
};

export const setPriceHistoryKeywordFilter = (key) => (dispatch) => {
  dispatch({ type: 'SET_KEYWORD_FILTER_FOR_PRICE_HISTORY', payload: { key } });
};

export const setStrategyKeywordFilter = (key) => (dispatch) => {
  dispatch({ type: 'SET_KEYWORD_FILTER_FOR_STRATEGIES', payload: { key } });
};

export const getProductDetail = ({ userId, sellerSku }) => (dispatch, getState) => {
  const { graphFilter } = getState().Products
  dispatch({ type: 'GET_PRODUCT_DETAILS_GRAPH_REQUEST' });

  return axios({
    method: 'GET',
    url: `/api/v2/repricer/product/user/${userId}/seller-sku/${sellerSku}`,
    params: {
      filter: { ...graphFilter }
    }
  })
    .then(({ data }) => {
      const { error, priceHistories } = data
      if (error) throw error;

      dispatch({
        type: 'GET_PRODUCT_DETAILS_GRAPH_SUCCESS',
        payload: { productDetails: priceHistories }
      })
    })
    .catch((error) => {
      notification.error({
        message: 'Repricer Mode',
        description: error.message,
        top: 65
      });
      
      return dispatch({ type: 'GET_PRODUCT_DETAILS_GRAPH_ERROR' });
    });
}

export const getAllProductStats = ({ userId }) => (dispatch, getState) => {
  dispatch({ type: 'GET_ALL_PRODUCT_STATS_GRAPH_REQUEST' });

  return axios({
    method: 'GET',
    url: `/api/v2/repricer/product/user/${userId}/stats`
  })
    .then(({ data }) => {
      const { error, success, ...rest } = data
      if (error) throw error;
      dispatch({
        type: 'GET_ALL_PRODUCT_STATS_GRAPH_SUCCESS',
        payload: { allProductStat: rest }
      })
    })
    .catch((error) => {
      notification.error({
        message: 'Repricer Mode',
        description: error.message,
        top: 65
      });
      
      return dispatch({ type: 'GET_ALL_PRODUCT_STATS_GRAPH_ERROR' });
    });
}

export const setGraphFilter = ({ key, value }) => (dispatch, getState) => {
  const { graphFilter } = getState().Products
  
  if (!value) delete graphFilter[key];
  else graphFilter[key] = value;

  dispatch({
    type: 'SET_PRODUCT_GRAPH_FILTER',
    payload: { graphFilter }
  })
}

export const getSaleStats = () => (dispatch) => {
  dispatch({ type: 'GET_SALE_STAT_FOR_REPRICER_DASHBOARD_REQUEST' });

  return axios({
    method: 'GET',
    url: `/api/v2/reports/sales_data?start_date=${moment().subtract(1, 'week').format('DD/MM/YYYY')}&end_date=${moment().format('DD/MM/YYYY')}`
  })
    .then(({ data }) => {
      const { graph_data } = data;
      dispatch({
        type: 'GET_SALE_STAT_FOR_REPRICER_DASHBOARD_SUCCESS',
        payload: { saleStats: graph_data }
      })
    })
    .catch((error) => {
      notification.error({
        message: 'SALE STAT',
        description: error.message,
        top: 65
      });
      
      return dispatch({ type: 'GET_SALE_STAT_FOR_REPRICER_DASHBOARD_ERROR' });
    });
}
