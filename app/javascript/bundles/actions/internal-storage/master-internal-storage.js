import axios from 'axios';
import { findIndex, isEmpty } from 'lodash';
import { notification } from 'antd';

export const getStorageLocationsItems = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().masterInternalStorage.pagination;
  const { filters, sortOptions } = getState().masterInternalStorage;

  const filters_hash = {
    filters: (filters || []),
    sortOptions: (sortOptions || {})
  };

  dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_MASTER_REQUEST' });
  axios({
    method: 'get',
    url: '/api/v2/locations/stored_items',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash
    }
  }).then(({ data }) => dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_MASTER_SUCCESS', payload: data }))
    .catch((error) => {
      if (axios.isCancel(error)) return;
      const { response } = error || {};
      const { data } = response || {};
      if (!(isEmpty(data))) {
        notification.error({
          message: 'GET LOCATION ITEMS',
          description: data.message,
          top: 65
        });
        return dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_MASTERS_FAILED' });
      }
      notification.error({
        message: 'GET LOCATION ITEMS',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_MASTERS_FAILED' });
    });
};
export const updateLocationItems = (
  locationId,
  userId,
  storedItemId,
  sellableQuantity,
  unSellableQuantity
) => (dispatch) => {
  dispatch({ type: 'UPDATE_LOCATION_ITEM_REQUEST' });
  let locationItem;

  if (sellableQuantity === null) {
    locationItem = {
      storeditem_id: storedItemId,
      unsellable_quantity: unSellableQuantity
    };
  } else {
    locationItem = {
      storeditem_id: storedItemId,
      sellable_quantity: sellableQuantity
    };
  }
  return axios({
    method: 'put',
    url: `/api/v2/locations/${locationId}`,
    params: {
      location: {
        user_id: userId,
        location_item: locationItem
      }
    }
  }).then(({ data }) => {
    const { success, location_item } = data;
    if (success) {
      notification.success({
        message: 'UPDATE QUANTITY',
        description: 'Location Item updated successfully!',
        top: 65
      });
      return dispatch({ type: 'UPDATE_LOCATION_ITEM_SUCCESS', payload: location_item });
    }
    notification.warning({
      message: 'UPDATE QUANTITY',
      description: 'Unable to update locationItem',
      top: 65
    });
    return dispatch({ type: 'UPDATE_LOCATION_ITEM_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data))) {
      notification.error({
        message: 'UPDATE LOCATION ITEM',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'UPDATE_LOCATION_ITEM_FAILED' });
    }
    notification.error({
      message: 'UPDATE LOCATION ITEM',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'UPDATE_LOCATION_ITEM_FAILED' });
  });
};

export const addItemForPO = (locationItemId, quantity) => (dispatch) => {
  dispatch({ type: 'ADD_LOCATION_ITEM_FOR_PO_MASTER_USER_REQUEST' });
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
      return dispatch({ type: 'ADD_LOCATION_ITEM_FOR_PO_MASTER_USER_SUCCESS', payload: updatedLocationItem });
    }
    notification.warning({
      message: 'ADD TO PO',
      description: message,
      top: 65
    });
    return dispatch({ type: 'ADD_LOCATION_ITEM_FOR_PO_MASTER_USER_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data))) {
      notification.error({
        message: 'ADD TO PO',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'ADD_LOCATION_ITEM_FOR_PO_MASTER_USER_FAILED' });
    }
    notification.error({
      message: 'ADD TO PO',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'ADD_LOCATION_ITEM_FOR_PO_MASTER_USER_FAILED' });
  });
};

export const clearUpdatedLocationItem = () => (dispatch) => {
  dispatch({ type: 'CLEAR_UPDATED_LOCATION_ITEM' });
};

export const removeStoredItem = (userId, locationId, storedItemId) => (dispatch) => {
  dispatch({ type: 'REMOVE_STORED_ITEM_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/locations/${locationId}/remove_items`,
    params: {
      location: {
        user_id: userId,
        location_items: [{
          storeditem_id: storedItemId
        }]
      }
    }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      notification.success({
        message: 'Remove Stored Item',
        description: message,
        top: 65
      });
      return dispatch({ type: 'REMOVE_STORED_ITEM_SUCCESS' });
    }
    notification.warning({
      message: 'Remove Stored Item',
      description: message,
      top: 65
    });

    return dispatch({ type: 'REMOVE_STORED_ITEM_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data))) {
      notification.error({
        message: 'REMOVE LOCATION ITEM',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'REMOVE_STORED_ITEM_FAILED' });
    }
    notification.error({
      message: 'REMOVE LOCATION ITEM',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'REMOVE_STORED_ITEM_FAILED' });
  });
};

export const lookupExistingListing = (asin , id) => (dispatch) => {
  dispatch({ type: 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/fba_removal_shipments/check_valid_asin',
    params: {
      asin,
      user_id: id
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

      return dispatch({ type: 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_SUCCESS', payload: { relist_sku: sku } });
    }

    return dispatch({ type: 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_FAILED', payload: { relist_sku: '' } });
  }).catch(() => dispatch({ type: 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_FAILED', payload: { relist_sku: '' } }));
};


export const saveReListing = (id, newAsin, newSku, quantity) => (dispatch) => {
  dispatch({ type: 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_REQUEST' });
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
      return dispatch({ type: 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_SUCCESS', payload: updatedLocationItem });
    }
    notification.warning({
      message: 'RE LISTING',
      description: message,
      top: 65
    });
    return dispatch({ type: 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_FAILED' });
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

    return dispatch({ type: 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_FAILED' });
  });
};

export const setLocationFilter = (locationId) => (dispatch, getState) => {
  const { filters } = getState().masterInternalStorage;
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
  dispatch({ type: 'SET_FILTERS_MASTER_LOCATIONS', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().masterInternalStorage;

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
  dispatch({ type: 'SET_FILTERS_MASTER_LOCATIONS', payload: { filters } });
};

export const getAllLocations = () => (dispatch) => {
  dispatch({ type: 'GET_ALL_USERS_LOCATIONS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/locations'
  }).then(({ data }) => dispatch({ type: 'GET_ALL_USERS_LOCATIONS_SUCCESS', payload: data })).catch(() => {
    notification.error({
      top: 80,
      message: 'Error in getAllLocations'
    });
    return dispatch({ type: 'GET_ALL_USERS_LOCATIONS_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data))) {
      notification.error({
        message: 'GET ALL LOCATIONS',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'GET_ALL_USERS_LOCATIONS_FAILED' });
    }
    notification.error({
      message: 'GET ALL LOCATIONS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_ALL_USERS_LOCATIONS_FAILED' });
  });
};

export const saveItemForStorage = ({
  identity,
  sellable,
  unsellable,
  user,
  vendor,
  location
}) => (dispatch) => {
  dispatch({ type: 'SAVE_ITEM_FOR_STORAGE_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/locations/${location}/add_items_to_storage`,
    data: {
      user_id: user,
      vendor_id: vendor,
      location_items: [{
        item_status: 'Excessive',
        sellable_quantity: sellable,
        unsellable_quantity: unsellable,
        item_ref: identity
      }]
    }
  })
  .then(() => {
    notification.success({
      message: 'SAVE STORAGE',
      description: 'Item has been added successfully into internal storage',
      top: 65
    });

    dispatch({ type: 'SAVE_ITEM_FOR_STORAGE_SUCCESS' });
    return { isAdded: true };
  })
  .catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'SAVE STORAGE',
      description: message || error.message,
      top: 65
    });
    dispatch({ type: 'SAVE_ITEM_FOR_STORAGE_FAILED' });
    return { error };
  });
};

export const getAllLocationsForUser = (id, locationWithItems) => (dispatch) => {
  dispatch({ type: 'GET_ALL_LOCATIONS_FOR_USER_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/locations/get',
    params: {
      user_id: id,
      location_with_items: locationWithItems
    }
  })
    .then(({ data }) => {
      dispatch({
        type: 'GET_ALL_LOCATIONS_FOR_USER_SUCCESS',
        payload: data
      });

      return { locations: data };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET ALL LOCATIONS FOR USER',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_ALL_LOCATIONS_FOR_USER_FAILED' });
      return { error };
    });
};
export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_ALL_USERS_FOR_FILTER_LOCATIONS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/locations/users'
  }).then(({ data }) => dispatch({ type: 'GET_ALL_USERS_FOR_FILTER_LOCATIONS_SUCCESS', payload: { users: data } })).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data))) {
      notification.error({
        message: 'GET ALL USERS',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'GET_ALL_USERS_FOR_FILTER_LOCATIONS_FAILED' });
    }
    notification.error({
      message: 'GET ALL USERS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_ALL_USERS_FOR_FILTER_LOCATIONS_FAILED' });
  });
};

export const getVendors = (id) => (dispatch) => {
  dispatch({ type: 'GET_ALL_VENDORS_FOR_ADDING_ITEM_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/locations/vendors?user_id=${id}`
  }).then(({ data }) => dispatch({ type: 'GET_ALL_VENDORS_FOR_ADDING_ITEM_SUCCESS', payload: data })).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data))) {
      notification.error({
        message: 'GET ALL VENDORS',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'GET_ALL_VENDORS_FOR_ADDING_ITEM_FAILED' });
    }
    notification.error({
      message: 'GET ALL VENDORS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_ALL_VENDORS_FOR_ADDING_ITEM_FAILED' });
  });
};

export const setUserFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().masterInternalStorage;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: '=',
        value: userId
      });
    }
  } else if (userId) {
    filters[filterIndex].value = userId;
  } else if (!userId) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_MASTER_LOCATIONS', payload: { filters } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_LOCATIONS_FOR_MASTER', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_LOCATIONS_FOR_MASTER', payload: { pageSize } });
};

export const saveNewLocation = ({ row, pallet, userId }) => (dispatch) => {
  dispatch({ type: 'SAVE_NEW_INTERNAL_LOCATION_FOR_MASTER_STORAGE_REQUEST' });

  return axios({
    method: 'POST',
    url: '/api/v2/locations',
    params: {
      location: {
        pallet,
        row,
        user_id: userId
      }
    }
  })
    .then(() => {
      notification.success({
        message: 'SAVE NEW LOCATION',
        description: 'New location has been added successfully',
        top: 65
      });
      dispatch({ type: 'SAVE_NEW_INTERNAL_LOCATION_FOR_MASTER_STORAGE_SUCCESS' });
      return { isAdded: true };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'SAVE NEW LOCATION',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'SAVE_NEW_INTERNAL_LOCATION_FOR_MASTER_STORAGE_FAILED' });
      return { error };
    });
};

export const setFilter = ({ field, operator, value }) => (dispatch, getState) => {
  const { filters } = getState().masterInternalStorage;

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

  dispatch({ type: 'SET_FILTERS_MASTER_VENDORS', payload: { filters } });
};

export const getExportProducts = () => (dispatch, getState) => {
  const {filters} = getState().masterInternalStorage;

  dispatch({type: 'GET_INTERNAL_EXPORT_PRODUCTS_REQUEST_FOR_MASTER'}); 

  return axios({
    method: 'get',
    url: '/api/v2/locations/stored_items',
    params:{
      filters_hash:{
        filters: (filters || [])
      }
    }
  }).then(({data})=>{
    const {locations} = data || {};
    dispatch({type: 'GET_INTERNAL_EXPORT_PRODUCTS_FOR_MASTER_SUCCESS'});

    return({products: locations})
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

    dispatch({ type: 'GET_INTERNAL_EXPORT_PRODUCTS_FOR_MASTER_FAILED' });
    return { error };
  })
}

export const getCurrentUserLocationsItems = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().masterInternalStorage.pagination;
  const { filters, sortOptions } = getState().masterInternalStorage;
  const filters_hash = {
    filters: (filters || []),
    sortOptions: (sortOptions || {})
  };
  dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_MASTER_USER_REQUEST' });
  axios({
    method: 'get',
    url: '/api/v2/locations/stored_items',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_MASTER_USER_SUCCESS', payload: data });
  })
    .catch((error) => {
      if (axios.isCancel(error)) return;
      notification.error({
        top: 80,
        message: 'Error in getCurrentUserLocationsItems',
        description: error.message
      });
      return dispatch({ type: 'GET_STORAGE_LOCATIONS_FOR_MASTER_USER_FAILED' });
    });
};

export const submitAddToWorkOrder = ({
  id,
  isLooseQty,
  looseQty,
  boxQty,
  boxInQty,
  bundleQuantity
}) => (dispatch, getState) => {
  dispatch({ type: 'ADD_TO_WORK_ORDER_FOR_LOCATIONS_REQUEST' });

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

        return dispatch({ type: 'ADD_TO_WORK_ORDER_FOR_LOCATIONS_FAILED' });
      }

      const { masterInternalStorage } = getState();
      const { locationsItems = [], addToWorkOrder } = masterInternalStorage || {};
      const index = findIndex(locationsItems, ({ id: locationId }) => locationId === id);
      locationsItems[index] = location_item;

      dispatch({
        type: 'ADD_TO_WORK_ORDER_FOR_LOCATIONS_SUCCESS',
        payload: {
          ...masterInternalStorage,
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

      dispatch({ type: 'ADD_TO_WORK_ORDER_FOR_LOCATIONS_FAILED' });
    });
};


export const reverifyGated = (locationItemId) => (dispatch) => {

  dispatch({ type: 'RE-VERIFY_GATED_REQUEST' })

  return axios({
    method: 'GET',
    url: `/api/v2/location_items/${locationItemId}/check_sku`
  })
  .then(({ data }) => {
    const { message, success } = data;

    if(success === true) {
      notification.success({
        message: 'RE-VERIFY GATED SUCCESS',
        description: message,
        top: 65
      });
      return dispatch({ type: 'RE-VERIFY_GATED_SUCCESS', payload: data });

    } else {
      notification.error({
        message: 'RE-VERIFY GATED FAILED',
        description: message ,
        top: 65
      });
      return dispatch({ type: 'RE-VERIFY_GATED_FAILED' });
    }

  })
  .catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data;

    notification.error({
      message: 'RE-VERIFY GATED FAILED',
      description: message || error.message,
      top: 65
    })
    return dispatch({ type: 'RE-VERIFY_GATED_FAILED' })
  })

}