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

  dispatch({ type: 'SET_FILTERS_RECEIVING', payload: { filters } });
};

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_RECEIVING_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_pos/users'
  })
    .then(({ data }) => dispatch({ type: 'GET_USERS_FOR_RECEIVING_SUCCESS', payload: data }))
    .catch((error) => {
      notification.error({
        message: 'GET USERS FOR RECEIVING',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_USERS_FOR_RECEIVING_FAILED' });
    });
};

export const getReceivings = () => (dispatch, getState) => {
  const { filters, pagination } = getState().inboundFlow;
  const { pageNumber, pageSize } = pagination;

  dispatch({ type: 'GET_RECEIVING_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/pending_pos/list_pending',
    params: {
      per_page: pageSize,
      page_num: pageNumber,
      filters_hash: {
        filters
      }
    }
  })
    .then(({ data }) => {
      const { total_records: total, pending_pos: receiving } = data;
      dispatch({
        type: 'GET_RECEIVING_SUCCESS',
        payload: {
          total,
          receiving
        }
      });
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;
      notification.error({
        message: 'GET RECEIVING',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_RECEIVING_FAILED' });
    });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_RECEIVING', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_RECEIVING', payload: { pageSize } });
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

  dispatch({ type: 'SET_FILTERS_RECEIVING', payload: { filters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_RECEIVING', payload: { sortOptions } });
};

export const submitReceiving = ({
  boxQty,
  boxInQty,
  expiry,
  looseQty,
  isLooseQty,
  id,
  isReceivedForShipment,
  location
}) => (dispatch, getState) => {
  dispatch({ type: 'SUBMIT_RECEINING_REQUEST' });

  return axios({
    method: 'post',
    url: `/api/v2/pending_pos/${id}/receive`,
    data: {
      box_qty: boxQty,
      case_qty: boxInQty,
      exp_date: expiry,
      loose_box: isLooseQty,
      working_qty: looseQty,
      location_id: location
    }
  })
    .then(({ data }) => {
      const { pending_po: pendingPoRoot, work_order: newWorkOrder } = data || {};
      const { pending_po: pendingPo } = pendingPoRoot || {};

      const { receiving } = getState().inboundFlow;
      const index = findIndex(receiving, ({ pending_po: po }) => po.id === pendingPo.id);
      receiving[index] = pendingPoRoot;
      dispatch({
        type: 'SUBMIT_RECEINING_SUCCESS',
        payload: {
          receiving,
          newReceived: pendingPoRoot,
          newWorkOrder,
          isReceivedForShipment
        }
      });

      return { newWorkOrder, newReceived: pendingPoRoot };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { msg } = data || {};
      notification.error({
        message: 'SUBMIT RECEIVING',
        description: msg || error.message,
        top: 65
      });

      dispatch({ type: 'SUBMIT_RECEIVING_FAILED' });

      return { error };
    });
};

export const complete = ({ id }) => (dispatch) => {
  dispatch({ type: 'MARK_AS_COMPLETE_REQUEST' });

  return axios({
    method: 'post',
    url: `/api/v2/pending_pos/${id}/complete`
  })
    .then(() => {
      notification.success({
        message: 'MARKED AS COMPLETE',
        description: 'Item is marked as completed successfully',
        top: 65
      });

      dispatch({ type: 'MARK_AS_COMPLETE_SUCCESS' });
      return { isCompleted: true };
    })
    .catch((error) => {
      notification.error({
        message: 'SUBMIT RECEINING',
        description: error.message,
        top: 65
      });

      dispatch({ type: 'MARK_AS_COMPLETE_FAILED' });
      return { error };
    });
};

export const recreateSku = ({ id }) => (dispatch) => {
  dispatch({ type: 'RECREATE_SKU_REQUEST' });

  return axios({
    method: 'post',
    url: `/api/v2/pending_pos/${id}/recreate_sku`
  })
    .then(() => {
      notification.success({
        message: 'RE-CREATE SKU',
        description: 'SKU has been re-created successfully',
        top: 65
      });

      dispatch({ type: 'RECREATE_SKU_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'RE-CREATE SKU',
        description: message || error.message,
        top: 65
      });

      return dispatch({ type: 'RECREATE_SKU_FAILED' });
    });
};

export const clearNewReceived = () => (dispatch) => dispatch({ type: 'CLEAR_NEW_RECEIVED' });

export const getCompanies = () => (dispatch) => {
  dispatch({ type: 'GET_COMPANIES_FOR_RECEIVING_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_pos/companies'
  })
    .then(({ data }) => dispatch({ type: 'GET_COMPANIES_FOR_RECEIVING_SUCCESS', payload: data }))
    .catch((error) => {
      notification.error({
        message: 'GET COMPANIES FOR RECEIVING',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_COMPANIES_FOR_RECEIVING_FAILED' });
    });
};

export const setCompanyFilter = (companyId) => (dispatch, getState) => {
  const { filters } = getState().inboundFlow;
  const filterIndex = findIndex(filters, { field: 'company_id' });
  if (filterIndex === -1) {
    if (companyId) {
      filters.push({
        field: 'company_id',
        operator: 'in',
        value: companyId
      });
    }
  } else if (companyId) {
    filters[filterIndex].value = companyId;
  } else if (!companyId) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_RECEIVING', payload: { filters } });
};

export const setUpdatePackcount = ({ id, packcount }) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_PACK_COUNT_FOR_RECEIVING_REQUEST' });

  return axios({
    method: 'put',
    url: `/api/v2/pending_pos/${id}/update_bundle_quantity`,
    data: {
      pending_po: JSON.stringify({
        bundle_quantity: packcount
      })
    }
  })
    .then(({ data }) => {
      const { pending_po: pendingPoRoot } = data || {};
      const { pending_po: pendingPo } = pendingPoRoot || {};

      const { receiving, updatePackcount } = getState().inboundFlow;
      const index = findIndex(receiving, ({ pending_po: po }) => po.id === pendingPo.id);
      receiving[index] = pendingPoRoot;

      dispatch({
        type: 'UPDATE_PACK_COUNT_FOR_RECEIVING_SUCCESS',
        payload: {
          receiving,
          updatePackcount: {
            ...updatePackcount,
            fetching: false,
            newPackcountReceived: pendingPoRoot
          }
        }
      });

      notification.success({
        message: 'UPDATE PACK COUNT',
        description: 'Pack count has been updated successfully',
        top: 65
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'UPDATE PACK COUNT',
        description: message || error.message,
        top: 65
      });

      return dispatch({ type: 'UPDATE_PACK_COUNT_FOR_RECEIVING_FAILED' });
    });
};

export const setIsUpdatedPackcountToFalse = () => (dispatch) => {
  dispatch({ type: 'SET_IS_UPDATED_PACKCOUNT_FALSE' });
}

export const setFilter = ({ field, value, operator }) => (dispatch, getState) => {
  const { filters } = getState().inboundFlow;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex === -1) {
    if (value) {
      filters.push({
        field,
        operator,
        value
      });
    }
  } else if (value) {
    filters[filterIndex].value = value;
  } else if (!value) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_RECEIVING', payload: { filters } });
};

export const markAsIncomplete = ({ id }) => (dispatch) => {
  dispatch({ type: 'MARK_AS_INCOMPLETE_REQUEST' });

  return axios({
    method: 'post',
    url: `/api/v2/pending_pos/${id}/incomplete`
  })
    .then(() => {
      notification.success({
        message: 'MARK AS INCOMPLETE',
        description: 'Item has been marked as incompleted successfully',
        top: 65
      });

      dispatch({ type: 'MARK_AS_INCOMPLETE_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'MARK AS INCOMPLETE',
        description: message || error.message,
        top: 65
      });

      return dispatch({ type: 'MARK_AS_INCOMPLETE_FAILED' });
    });
};

export const getVendors = ({ userId }) => (dispatch) => {
  dispatch({ type: 'GET_VENDORS_BY_USER_FOR_RECEIVING_REQUEST' });
  return axios({
    method: 'GET',
    url: '/api/v2/locations/vendors',
    params: {
      user_id: userId
    }
  })
    .then(({ data }) => {
      dispatch({
        type: 'GET_VENDORS_BY_USER_FOR_RECEIVING_SUCCESS',
        payload: { vendors: data }
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET VENDORS',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_VENDORS_BY_USER_FOR_RECEIVING_FAILED' });
    });
};

export const getLocations = ({ userId }) => (dispatch) => {
  dispatch({ type: 'GET_LOCATIONS_BY_USER_FOR_RECEIVING_REQUEST' });
  return axios({
    method: 'GET',
    url: '/api/v2/locations/get',
    params: {
      user_id: userId
    }
  })
    .then(({ data }) => {
      dispatch({
        type: 'GET_LOCATIONS_BY_USER_FOR_RECEIVING_SUCCESS',
        payload: { locations: data }
      });
      return { locations: data };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET LOCATIONS',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_LOCATIONS_BY_USER_FOR_RECEIVING_FAILED' });
    });
};

export const saveNewLocation = ({ row, pallet, userId }) => (dispatch) => {
  dispatch({ type: 'SAVE_NEW_INTERNAL_LOCATION_FOR_RECEIVING_REQUEST' });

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
      dispatch({ type: 'SAVE_NEW_INTERNAL_LOCATION_FOR_RECEIVING_SUCCESS' });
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

      dispatch({ type: 'SAVE_NEW_INTERNAL_LOCATION_FOR_RECEIVING_FAILED' });
      return { error };
    });
};

export const addIntoInternalStorage = ({
  identity,
  sellable,
  unsellable,
  user,
  vendor,
  location
}) => (dispatch) => {
  dispatch({ type: 'SAVE_STORAGE_ITEM_FOR_RECEIVING_REQUEST' });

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

      dispatch({ type: 'SAVE_STORAGE_ITEM_FOR_RECEIVING_SUCCESS' });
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
      dispatch({ type: 'SAVE_STORAGE_ITEM_FOR_RECEIVING_FAILED' });
      return { error };
    });
};

export const checkSku = ({ id }) => (dispatch, getState) => {
  const { receiving } = getState().inboundFlow;
  dispatch({ type: 'CHECK_SKU_RECEIVING_REQUEST' });

  return axios({
    method: 'GET',
    url: `/api/v2/pending_pos/${id}/check_sku`
  })
    .then(({ data }) => {
      const { pending_po: pendingPo } = data || {};

      const index = findIndex(receiving, ({ pending_po: po }) => po.id === pendingPo.id);
      receiving[index].pending_po = pendingPo;

      notification.success({
        message: 'GATED STATUS REFRESHED',
        description: 'Gated Status has been refreshed',
        top: 65
      });

      dispatch({
        type: 'CHECK_SKU_RECEIVING_SUCCESS',
        payload: { receiving }
      });

      return { pendingPo: pendingPo };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'VERIFY GATED',
        description: message || error.message,
        top: 65
      });
      dispatch({ type: 'CHECK_SKU_RECEIVING_FAILED' });
      return { error };
    });
};

export const addDimensions = (item_dimensions, package_dimensions, vendorItemId, shouldItemValuesGo) => (dispatch, getState) => {
  dispatch({ type: 'ADDING_DIMESIONS_REQUEST' });
  if (shouldItemValuesGo) {
    return axios({
      method: 'PUT',
      url: `/api/v2/vendor_items/${vendorItemId}/dimensions`,
      data: {
        item_dimensions,
        package_dimensions
      }
    }).then(({ data }) => {
      const { success, message } = data || {};
      if (success) {
        notification.success({
          message: 'ADDING DIMENSIONS SUCCESSFUL',
          description: message,
          top: 65
        });
        return dispatch({ type: 'ADDIN_DIMENSIONS_SUCCESSFUL', payload: { success } })
      } else {
        notification.error({
          message: 'ADDING DIMENSIONS FAILED',
          description: message || 'Dimensions cannot be addded',
          top: 65
        });
        return dispatch({ type: 'ADDING_DIMENSIONS_FAILED' })
      }

    }).catch((err) => {
      const { response } = err || {};
      const { data } = response || {};
      const { message } = data || {};
      notification.error({
        message: 'ADDING DIMENSIONS FAILED',
        description: message || err.message,
        top: 65
      });
      dispatch({ type: 'ADDING_DIMENSIONS_FAILED' })
      return { err }
    })
  } else if (!shouldItemValuesGo) {
    return axios({
      method: 'PUT',
      url: `/api/v2/vendor_items/${vendorItemId}/dimensions`,
      data: {
        // item_dimensions,
        package_dimensions
      }
    }).then(({ data }) => {
      const { success, message } = data || {};
      if (success) {
        notification.success({
          message: 'ADDING DIMENSIONS SUCCESSFUL',
          description: message,
          top: 65
        });
        return dispatch({ type: 'ADD    ING_DIMENSIONS_SUCCESSFUL', payload: { success } })
      } else {
        notification.error({
          message: 'ADDING DIMENSIONS FAILED',
          description: message || 'Dimensions cannot be addded',
          top: 65
        });
        return dispatch({ type: 'ADDING_DIMENSIONS_FAILED' })
      }

    }).catch((err) => {
      const { response } = err || {};
      const { data } = response || {};
      const { message } = data || {};
      notification.error({
        message: 'ADDING DIMENSIONS FAILED',
        description: message || err.message,
        top: 65
      });
      dispatch({ type: 'ADDING_DIMENSIONS_FAILED' })
      return { err }
    })
  }

}
