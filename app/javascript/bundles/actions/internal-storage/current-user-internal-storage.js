import axios from 'axios';
import { findIndex, isEmpty } from 'lodash';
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
  }).then(({ data }) => {
    return dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_SUCCESS', payload: data });
  })
    .catch((error) => {
      if (axios.isCancel(error)) return;
      notification.error({
        top: 80,
        message: 'Error in getCurrentUserLocationsItems',
        description: error.message
      });
      return dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_FAILED' });
    });
};

export const addItemForPO = (locationItemId, quantity) => (dispatch) => {
  dispatch({ type: 'ADD_LOCATION_ITEM_FOR_PO_END_USER_REQUEST' });
  return axios({
    method: 'post',
    url: `/api/v2/location_items/${locationItemId}/add_to_po`,
    params: {
      quantity
    }
  }).then(({ data }) => {
    const { success, message, location_item: updatedLocationItem } = data;
    if (success) {
      notification.success({
        message: 'ADD TO PO',
        description: message,
        top: 65
      });
      return dispatch({ type: 'ADD_LOCATION_ITEM_FOR_PO_END_USER_SUCCESS', payload: updatedLocationItem });
    }
    notification.warning({
      message: 'ADD TO PO',
      description: message,
      top: 65
    });
    return dispatch({ type: 'ADD_LOCATION_ITEM_FOR_PO_END_USER_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data))) {
      notification.error({
        message: 'ADD TO PO',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'ADD_LOCATION_ITEM_FOR_PO_END_USER_FAILED' });
    }
    notification.error({
      message: 'ADD TO PO',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'ADD_LOCATION_ITEM_FOR_PO_END_USER_FAILED' });
  });
};

export const clearUpdatedLocationItem = () => (dispatch) => {
  dispatch({ type: 'CLEAR_UPDATED_LOCATION_ITEM_FOR_END_USER' });
};

export const getUserLocations = () => (dispatch) => {
  dispatch({ type: 'GET_CURRENT_USER_LOCATIONS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/locations/get',
    params: {
      location_with_items: true
    }
  }).then(({ data }) => dispatch({ type: 'GET_CURRENT_USER_LOCATIONS_SUCCESS', payload: data })).catch(() => {
    notification.error({
      top: 80,
      message: 'Error in getAllLocations'
    });
    return dispatch({ type: 'GET_CURRENT_USER_LOCATIONS_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_LOCATIONS_FOR_CURRENT', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_LOCATIONS_FOR_CURRENT', payload: { pageSize } });
};

export const setLocationFilter = (locationId) => (dispatch, getState) => {
  const { filters } = getState().currentUserInternalStorage;
  const filterIndex = findIndex(filters, { field: 'location_id' });
  if (filterIndex === -1) {
    if (locationId) {
      filters.push({
        field: 'location_id',
        operator: '=',
        value: locationId
      });
    }
  } else if (locationId) {
    filters[filterIndex].value = locationId;
  } else if (!locationId) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_CURRENT_USER_LOCATIONS', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().currentUserInternalStorage;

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
  dispatch({ type: 'SET_FILTERS_CURRENT_USER_LOCATIONS', payload: { filters } });
};

export const setFilter = ({ field, operator, value }) => (dispatch, getState) => {
  const { filters } = getState().currentUserInternalStorage;

  const filterIndex = findIndex(filters, { field });
  if (filterIndex === -1) {
    if (value) {
      filters.push({ field, operator, value });
    }
  } else if (value) {
    filters[filterIndex].value = value;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_CURRENT_USER_LOCATIONS', payload: { filters } });
};

export const submitAddToWorkOrder = ({
  id,
  isLooseQty,
  looseQty,
  boxQty,
  boxInQty,
  bundleQuantity
}) => (dispatch, getState) => {
  dispatch({ type: 'CURRENT_USER_INTERNAL_STORAGE_ADD_TO_WORK_ORDER_FOR_LOCATIONS_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/location_items/${id}/generate_work_order`,
    data: {
      quantity: looseQty,
      bundle_quantity: bundleQuantity,
      box_qty: boxQty,
      case_qty: boxInQty,
      loose_box: isLooseQty
    }
  })
    .then(({ data }) => {
      const { success, message, location_item } = data || {};

      if (success === false) {
        notification.error({
          message: 'ADD TO WORK ORDER',
          description: message,
          top: 65
        });

        return dispatch({ type: 'CURRENT_USER_INTERNAL_STORAGE_ADD_TO_WORK_ORDER_FOR_LOCATIONS_FAILED' });
      }

      const { currentUserInternalStorage } = getState();
      const { locationsItems = [], addToWorkOrder } = currentUserInternalStorage || {};
      const index = findIndex(locationsItems, ({ id: locationId }) => locationId === id);
      locationsItems[index] = location_item;

      dispatch({
        type: 'CURRENT_USER_INTERNAL_STORAGE_ADD_TO_WORK_ORDER_FOR_LOCATIONS_SUCCESS',
        payload: {
          ...currentUserInternalStorage,
          locationsItems,
          addToWorkOrder: {
            ...addToWorkOrder,
            fetching: false,
            locationItem: location_item
          }
        }
      });

      notification.success({
        message: 'ADD TO WORK ORDER',
        description: 'Item has been added successfully into work order',
        top: 65
      });

      return { locationItem: location_item };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'ADD TO WORK ORDER',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'CURRENT_USER_INTERNAL_STORAGE_ADD_TO_WORK_ORDER_FOR_LOCATIONS_FAILED' });
    });
};

export const lookupExistingListing = (asin) => (dispatch) => {
  dispatch({ type: 'CURRENT_USER_INTERNAL_STORAGE_SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/fba_removal_shipments/check_valid_asin',
    params: {
      asin
    }
  }).then(({ data }) => {
    const { found } = data;

    if (found) {
      const { sku } = data.item;

      notification.success({
        message: 'RE LABEL',
        description: 'We found an existing listing against this ASIN !',
        top: 65
      });

      return dispatch({ type: 'CURRENT_USER_INTERNAL_STORAGE_SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_SUCCESS', payload: { relist_sku: sku } });
    }

    return dispatch({ type: 'CURRENT_USER_INTERNAL_STORAGE_SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_FAILED', payload: { relist_sku: '' } });
  }).catch(() => dispatch({ type: 'CURRENT_USER_INTERNAL_STORAGE_SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_FAILED', payload: { relist_sku: '' } }));
};

export const clearRelistSKU = () => (dispatch) => {
  return dispatch({ type: 'RESET_RELIST_SKU', payload: { relist_sku: null } });
}

export const saveReListing = (id, newAsin, newSku, quantity) => (dispatch) => {
  dispatch({ type: 'SAVE_RELISTING_CURRENT_INTERNAL_STORAGE_REQUEST' });
  return axios({
    method: 'post',
    url: `/api/v2/location_items/${id}/relist`,
    params: {
      new_asin: newAsin,
      new_sku: newSku
    }
  }).then(({ data }) => {
    const { message, success, location_item: updatedLocationItem } = data;

    if (success) {
      notification.success({
        message: 'RE LISTING',
        description: message,
        top: 65
      });
      return dispatch({ type: 'SAVE_RELISTING_CURRENT_INTERNAL_STORAGE_SUCCESS', payload: updatedLocationItem });
    }
    notification.warning({
      message: 'RE LISTING',
      description: message,
      top: 65
    });
    return dispatch({ type: 'SAVE_RELISTING_CURRENT_INTERNAL_STORAGE_FAILED' });
  }).catch((error) => {
    let errorMessage = error.message || '';
    if (error.response && error.response.data && error.response.data.message) {
      errorMessage = error.response.data.message || '';
    }

    errorMessage = errorMessage.replace('ATVPDKIKX0DER', 'US');
    errorMessage = errorMessage.replace('A2EUQ1WTGCTBG2', 'Canada');
    errorMessage = errorMessage.replace('A1AM78C64UM0Y8', 'Mexico');

    notification.error({
      message: 'RELISTING',
      description: errorMessage,
      top: 65
    });

    return dispatch({ type: 'SAVE_RELISTING_CURRENT_INTERNAL_STORAGE_FAILED' });
  });
};

export const getWarehouses = () => (dispatch) => {
  dispatch({ type: 'GET_WAREHOUSES_FOR_USER_STORAGE_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/locations/warehouses_by_user',
  })
    .then(({ data }) => {
      const { warehouses } = data || {};
      dispatch({
        type: 'GET_WAREHOUSES_FOR_USER_STORAGE_SUCCESS',
        payload: { warehouses }
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET WAREHOUSES',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_WAREHOUSES_FOR_USER_STORAGE_FAILED' });
    });
};

export const getExportProducts = () => (dispatch, getState) => {
  const { filters } = getState().currentUserInternalStorage;
  dispatch({ type: 'GET_INTERNAL_EXPORT_PRODUCTS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/locations/stored_items_by_user',
    params: {
      filters_hash: {
        filters: (filters || [])
      }
    }
  }).then(({ data }) => {
    const { locations } = data || {};
    dispatch({ type: 'GET_INTERNAL_EXPORT_PRODUCTS_SUCCESS' })

    return ({ products: locations })
  }).catch((error) => {
    if (axios.isCancel(error)) return;

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'Get Products',
      description: message || error.message,
      top: 65
    });

    dispatch({ type: 'GET_INTERNAL_EXPORT_PRODUCTS_FAILED' });
    return { error };
  })
}