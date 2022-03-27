import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

export const syncInventory = () => (dispatch, getState) => {
  dispatch({ type: 'SYNC_INVENTORY_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/seller_skus/sync',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
  }).then(({ data }) => {
    const { status } = data;
    return dispatch({ type: 'SYNC_INVENTORY_SUCCESS', status });
  }).catch((error) => {
    notification.error({
      message: 'Sync Inventory',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'SYNC_INVENTORY_FAILED' });
  });
};

export const getProducts = (inventoryOf) => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().products.pagination;
  const { filters, sortOptions } = getState().products;
  dispatch({ type: 'GET_INVENTORY_PRODUCTS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus',
    params: {
      inventory_of: inventoryOf,
      filters_hash: {
        pageNumber: (pageNumber || 1),
        limit: (pageSize || 25),
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_INVENTORY_PRODUCTS_SUCCESS', payload: data });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification['error']({
      message: 'Get Products',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_INVENTORY_PRODUCTS_FAILED' });
  });
};

export const fetchVendorNames = (inventoryOf, for_inventory = false) => (dispatch) => {
  dispatch({ type: 'GET_VENDOR_NAMES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/vendors',
    params: {
      inventory_of: inventoryOf,
      for_inventory
    }
  }).then(({ data }) => {
    const { message } = data;
    return dispatch({ type: 'GET_VENDOR_NAMES_SUCCESS', payload: message });
  }).catch((error) => {
    notification.error({
      message: 'FetchVendorNames',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDOR_NAMES_FAILED' });
  });
};

export const updateProductInformation = (sellerSkuId, productInformation) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_PRODUCT_INFO_REQUEST' });
  let { cost, min_price, max_price, pack_count } = productInformation;

  axios({
    method: 'put',
    url: `/api/v2/seller_skus/${sellerSkuId}`,
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      seller_sku: {
        cost: Number(cost),
        min_price: Number(min_price),
        max_price: Number(max_price),
        pack_count: Number(pack_count)
      }
    }
  }).then(({ data }) => {
    const { seller_sku } = data;
    return dispatch({ type: 'UPDATE_PRODUCT_INFO_SUCCESS', payload: seller_sku });
  }).catch((error) => {
    notification['error']({
      message: 'Update Product Information',
      description: error.message,
      top: 65
    });

    dispatch({ type: 'UPDATE_PRODUCTS_INFO_FAILED' });
  });
};

export const placeOrder = ({ id, reorder_quantity }) => (dispatch, getState) => {
  dispatch({ type: 'PLACE_ORDER_REQUEST' });

  axios({
    method: 'post',
    url: '/api/v2/seller_skus/add_to_po',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      vendor_item_id: id,
      quantity: reorder_quantity
    }
  }).then(({ data }) => {
    return dispatch({ type: 'PLACE_ORDER_SUCCESS', payload: data });
  }).catch((error) => {
    notification['error']({
      message: 'Place Order',
      description: error.message,
      top: 65
    });

    dispatch({ type: 'PLACE_ORDER_FAILED' });
  });
  notification['success']({
    message: 'Order placed successfully!',
    duration: 3,
    top: 65
  });
};

export const clearPOData = () => (dispatch, getState) => {
  dispatch({ type: 'CLEAR_PO_DATA' });
};

export const getDataForOrderPlacement = (sellerSkuId) => (dispatch, getState) => {
  dispatch({ type: 'GET_DATA_FOR_PO_REQUEST' });

  axios({
    method: 'get',
    url: `/api/v2/seller_skus/${sellerSkuId}/get_vendor_items`,
  }).then(({ data }) => {
    return dispatch({ type: 'GET_DATA_FOR_PO_SUCCESS', payload: data });
  }).catch((error) => {
    notification['error']({
      message: 'Get data for Order Placement',
      description: error.message,
      top: 65
    });

    dispatch({ type: 'GET_DATA_FOR_PO_FAILED' });
  });
};

export const getAggregateDataForProducts = (inventoryOf) => (dispatch, getState) => {
  const { filters } = getState().products;
  dispatch({ type: 'GET_AGGREGATE_DATA_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/aggregate_records',
    params: {
      inventory_of: inventoryOf,
      filters_hash: {
        filters: (filters || [])
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_AGGREGATE_DATA_SUCCESS', payload: data });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification['error']({
      message: 'Get aggregate data for products',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_AGGREGATE_DATA_FAILED' });
  });
};

export const setInventoryProdPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_INVENTORY_PRODUCTS', payload: { pageNumber } });
}

export const setInventoryProdPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_INVENTORY_PRODUCTS', payload: { pageSize } });
}

export const setVendorNameFilter = (vendorIds) => (dispatch, getState) => {
  const { filters } = getState().products;
  const filterIndex = findIndex(filters, { field: 'vendor_id' });
  if (filterIndex === -1) {
    if (vendorIds && vendorIds.length) {
      filters.push({
        field: 'vendor_id',
        operator: 'in',
        value: vendorIds
      });
    }
  } else {
    if (vendorIds && vendorIds.length) {
      filters[filterIndex].value = vendorIds;
    } else if (!vendorIds.length) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_PRODUCTS', payload: { filters } });
}

export const setSkipFromCalculationFilter = (skip_from_calculation) => (dispatch, getState) => {
  const { filters } = getState().products;
  const filterIndex = findIndex(filters, { field: 'skip_from_calculation' });
  if (filterIndex === -1) {
    if (skip_from_calculation) {
      filters.push({
        field: 'skip_from_calculation',
        operator: 'in',
        value: (skip_from_calculation === 'yes')
      });
    }
  } else {
    if (skip_from_calculation) {
      filters[filterIndex].value = (skip_from_calculation === 'yes');
    } else {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_PRODUCTS', payload: { filters } });
}

export const setStrandedFilter = (stranded) => (dispatch, getState) => {
  const { filters } = getState().products;
  const filterIndex = findIndex(filters, { field: 'stranded' });
  if (filterIndex === -1) {
    if (stranded === true) {
      filters.push({
        field: 'stranded',
        operator: '=',
        value: stranded
      });
    }
  } else {
    if (stranded === false) {
      filters.splice(filterIndex, 1);
    } else if (!stranded) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_PRODUCTS', payload: { filters } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().products;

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

export const setMissingCostFilter = (missingCost) => (dispatch, getState) => {
  const { filters } = getState().products;
  const filterIndex = findIndex(filters, { field: 'missing_cost' });
  if (filterIndex !== -1) {
    if (!missingCost) {
      filters.splice(filterIndex, 1);
    } else {
      filters[filterIndex].value = missingCost;
    }
  } else if (missingCost) {
    filters.push({ field: 'missing_cost', value: missingCost });
  }

  dispatch({ type: 'SET_FILTERS_PRODUCTS', payload: { filters } });
}

export const setExpireInMonthFilter = ({ isExpireInMonth }) => (dispatch, getState) => {
  const { filters } = getState().products;
  const filterIndex = findIndex(filters, { field: 'expire_in_month' });
  if (filterIndex !== -1) {
    if (!isExpireInMonth) {
      filters.splice(filterIndex, 1);
    } else {
      filters[filterIndex].value = isExpireInMonth;
    }
  } else if (isExpireInMonth) {
    filters.push({ field: 'expire_in_month', value: isExpireInMonth });
  }

  dispatch({ type: 'SET_FILTERS_PRODUCTS', payload: { filters } });
}

export const getProductDetail = ({ id }) => (dispatch) => {
  dispatch({ type: 'GET_INVENTORY_PRODUCTS_DETAILS_REQUEST' });

  return axios({
    method: 'GET',
    url: `/api/v2/seller_skus/${id}/fulfillments`,
  })
    .then(({ data }) => {
      const { fulfillments } = data || {};
      dispatch({
        type: 'GET_INVENTORY_PRODUCTS_DETAILS_SUCCESS',
        payload: { productDetails: fulfillments }
      });
    })
    .catch((error) => {
      notification.error({
        message: 'Get Product Details',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_INVENTORY_PRODUCTS_DETAILS_FAILED' });
    });
};

export const getExportProducts = ({ inventoryOf, withoutPagination }) => (dispatch, getState) => {
  const { filters } = getState().products;
  dispatch({ type: 'GET_EXPORT_PRODUCTS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus',
    params: {
      without_pagination: withoutPagination,
      inventory_of: inventoryOf,
      filters_hash: {
        filters: (filters || [])
      }
    }
  })
    .then(({ data }) => {
      const { items } = data || {};
      dispatch({ type: 'GET_EXPORT_PRODUCTS_SUCCESS' });

      return { products: items };
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'Get Products',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_EXPORT_PRODUCTS_FAILED' });

      return { error };
    });
};

export const setEnableStatusForRestock = ({ restock_status, id }) => (dispatch) => {
  return axios({
    method: 'put',
    url: `/api/v2/seller_skus/${id}`,
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      seller_sku: {
        restock_status
      }
    }
  }).then(({ data } = {}) => {
    if (data) return { data };
    notification['error']({
      message: 'SET RESTOCK STATUS FOR SKU',
      description: 'Something went wrong !!',
      top: 65
    });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification['error']({
      message: 'SET RESTOCK STATUS FOR SKU',
      description: error.message,
      top: 65
    });
  });
};
