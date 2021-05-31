import axios from "axios";
import { notification } from "antd";
import { findIndex, extend } from "lodash";

export const getAddresses = () => (dispatch, getState) => {
  const { filters } = getState().incommingPOs;
  const { page, perPage } = getState().incommingPOs.pagination;
  dispatch({ type: "FETCHING_INCOMING_POS" });
  axios({
    method: "GET",
    url: "/api/v2/pending_po_indices/incomplete",
    params: {
      page: (page || 1),
      per_page: (perPage || 10),
      filters_hash: {
        filters: (filters || []),
      },
    },
  }).then(({ data }) => {
    dispatch({ type: "GOT_ADDRESSES", payload: { data } });
  }).catch((error) => {
    notification.error({
      message: "GET REQUEST",
      description: error.message,
      top: 65,
    });
    return dispatch({ type: 'FETCHING_INCOMING_POS_FAILED' })
  });
};

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_pos/users',
  }).then(({ data }) => {
    return dispatch({ type: 'GET_USERS_SUCCESS', payload: data })
  }).catch((error) => {
    notification.error({
      message: 'GET USERS FOR INCOMMING POS',
      description: error.message || 'Failed to get Users',
      top: 65
    });
    return dispatch({ type: 'GET_USERS_FAILED' });
  })
}

export const getArrivedData = () => (dispatch, getState) => {
  const { filters, pagination } = getState().incommingPOs;
  const { page, perPage } = pagination || {};
  dispatch({ type: 'GET_ARRIVED_DATA_REQUEST' });
  return axios({
    method: 'GET',
    url: '/api/v2/pending_po_index_arriveds',
    params: {
      page: (page || 1),
      per_page: (perPage || 10),
      filters_hash: {
        filters: (filters || []),
      },
    }
  }).then(({ data }) => {
    const { success, message } = data || {};
    if (success) {
      return dispatch({ type: 'GET_ARRIVED_DATA_SUCCESS', payload: data })
    } else {
      notification.error({
        message: "GET ARRIVED DATA",
        description: message || 'Failed to Fetch Arrived Data',
        top: 65,
      })
      return dispatch({ type: 'GET_ARRIVED_DATA_FAILED' })
    }
  }).catch((error) => {
    notification.error({
      message: "GET ARRIVED DATA",
      description: error.message || 'Failed to Fetch Arrived Data ',
      top: 65,
    });
    return dispatch({ type: 'GET_ARRIVED_DATA_FAILED' })
  })
}

export const hideRowPermanently = ({ pending_po_indices_id }) => (dispatch) => {
  dispatch({ type: 'HIDE_INCOMMING_PO_REQUEST' });
  return axios({
    method: 'PATCH',
    url: `/api/v2/pending_po_indices/${pending_po_indices_id}/mark_as_hide`
  }).then(({ data }) => {

    const { status, message } = data || {};
    if (status == 200) {
      notification.success({
        message: 'HIDE PO',
        description: message || 'PO hidden successfully',
        top: 65
      })
      return dispatch({ type: 'HIDE_INCOMMING_PO_SUCCESS', payload: { status } })
    } else {
      notification.error({
        message: 'HIDE PO',
        description: message || 'Unable to hide PO.',
        top: 65
      });
      return dispatch({ type: 'HIDE_INCOMMING_PO_FAILED' })
    }

  }).catch((error) => {
    notification.error({
      message: 'HIDE PO',
      description: error.message || 'Unable to hide PO.',
      top: 65
    });
    dispatch({ type: 'HIDE_INCOMMING_PO_FAILED' })
  })
}

export const getLocations = (userId) => (dispatch, getState) => {
  dispatch({ type: 'GET_LOCATIONS_FOR_INTERNAL_STORAGE_GRID_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/locations/get',
    params: {
      user_id: userId
    }
  }).then(({ data }) => {

    return dispatch({ type: 'GET_LOCATIONS_FOR_INTERNAL_STORAGE_GRID_SUCCESS', payload: { locations: data } })

  }).catch((error) => {
    notification.error({
      message: 'GET LOCATIONS',
      description: error.message || 'Fetching Locations Failed',
      top: 65
    });
    return dispatch({ type: 'GET_LOCATIONS_FOR_INTERNAL_STORAGE_GRID_FAILED' })
  })
}

export const getReceivingStats = () => (dispatch, getState) => {
  dispatch({ type: 'GET_RECEIVING_STATS_REQUEST' })
  return axios({
    method: 'GET',
    url: '/api/v2/pending_po_indices/po_data_stats',
  }).then(({ data }) => {
    const { status, stats, message } = data || {};
    if (status == 200) {
      return dispatch({ type: 'GET_RECEIVING_STATS_SUCCESS', payload: { stats } })
    } else {
      notification.error({
        message: 'GET RECEIVING STATS',
        description: message || 'GET RECEIVING STATS FAILED',
        top: 65
      });
      return dispatch({ type: 'GET_RECEIVING_STATS_FAILED' })

    }
  }).catch((error) => {
    notification.error({
      message: 'GET RECEIVING STATS',
      description: error.message || 'GET RECEIVING STATS FAILED',
      top: 65
    });
    return dispatch({ type: 'GET_RECEIVING_STATS_FAILED' })
  })
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  const page = pageNumber;
  dispatch({ type: "SET_PAGE_NUMBER", payload: { page } });
};

export const setPageSize = (perPage) => (dispatch) => {
  dispatch({ type: "SET_PAGE_SIZE", payload: { perPage } });
};

export const setFilter = (field, keyword) => (dispatch, getState) => {
  const { filters } = getState().incommingPOs;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex !== -1) {
    if (!keyword) {
      filters.splice(filterIndex, 1)
    } else {
      filters[filterIndex].value = keyword;
    }
  } else if (keyword) {
    filters.push({ field, value: keyword });
  }
  dispatch({ type: 'SET_FILTER' })
}

export const addPOSIndecies = (poId, user_id, tracking_number) => (dispatch) => {
  return axios({
    method: "post",
    url: "/api/v2/pending_po_indices/marked_as_arrived",
    data: {
      pending_po_index_id: poId,
      user_id: user_id || null,
      tracking_number: tracking_number
    },
  }).then(({ data }) => {
    const { message } = data;
    notification.success({
      message: "Receive Request",
      description: message,
      top: 65,
    });
    return dispatch({ type: "MARKED_AS_RECEIVED_SUCCEED" });
  }).catch((error) => {
    notification.error({
      message: "PATCH REQUEST",
      description: error.message,
      top: 65,
    });
    return dispatch({ type: "MARKED_AS_RECEIVED_FAILED" });
  });
};


export const saveNewLocation = ({ row, pallet, userId }) => (dispatch) => {
  dispatch({ type: 'ADD_LOCATIONS_AGAINST_PO_REQUEST' });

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
    .then(({ data }) => {
      notification.success({
        message: 'SAVE NEW LOCATION',
        description: 'New location has been added successfully',
        top: 65
      });
      dispatch({ type: 'ADD_LOCATIONS_AGAINST_PO_SUCCESS' });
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

      dispatch({ type: 'ADD_LOCATIONS_AGAINST_PO_FAILED' });
      return { error };
    });
};

export const getPendingPoIndexes = (id) => (dispatch) => {
  dispatch({ type: 'GET_PENDING_POS_ID_REQUEST' })
  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/${id}/pending_pos`
  }).then(({ data }) => {
    const { pending_po_index, status, message } = data || {};
    const { pending_pos } = pending_po_index.length > 0 ? pending_po_index[0] : {};
    if (status) {

      const objectsArr = pending_pos && pending_pos.map(({ vendoritem_id }, index) => {
        return {
          location_id: '',
          item_status: 'Excessive',  // REMOVE
          sellable_quantity: '',
          unsellable_quantity: '',
          warehouse_id: '',    // REMOVE
          storeditem_id: vendoritem_id  // REMOVE
        }
      })

      return dispatch({ type: 'GET_PENDING_POS_ID_SUCCESS', payload: { pending_pos, objectsArr } });
    } else {
      notification.error({
        message: "GET REQUEST",
        description: message || 'Get Pending Po Indexes Failed',
        top: 65,
      });
      return dispatch({ type: "GET_PENDING_POS_ID_FAILED" });
    }

  }).catch((error) => {
    notification.error({
      message: "GET REQUEST",
      description: error.message,
      top: 65,
    });
    return dispatch({ type: "GET_PENDING_POS_ID_FAILED" });
  })
}

export const saveQuantities = (value, quantityType, vendoritemId) => (dispatch, getState) => {
  const { objectsArr } = getState().incommingPOs || {};
  const obj = objectsArr.find(({ storeditem_id }) => storeditem_id === vendoritemId);
  const index = objectsArr.findIndex(({ storeditem_id }) => storeditem_id === vendoritemId);
  if (quantityType == 'location_id') {
    const values = value.split("-")
    obj[quantityType] = values[0];
    obj['warehouse_id'] = values[1];
  } else {
    obj[quantityType] = value;
  }
  objectsArr[index] = obj;

  if (objectsArr[index].sellable_quantity && objectsArr[index].location_id) {
    dispatch({ type: 'STATE_PERSIST_ENABLE_BUTTON', payload: { objectsArr } });
  } else {
    dispatch({ type: 'STATE_PERSIST', payload: { objectsArr } });
  }

}

export const savePendingPos = (user_id, rowId) => (dispatch, getState) => {
  const { objectsArr } = getState().incommingPOs;
  let pending_pos_to_go = [];
  objectsArr.forEach((item) => {
    const { location_id, sellable_quantity } = item || {};
    if (location_id && sellable_quantity) {
      pending_pos_to_go.push(item)
    }
  });

  dispatch({ type: 'PENDING_POS_SAVED_REQUEST' });
  return axios({
    method: 'POST',
    url: `/api/v2/pending_po_indices/${rowId}/add_items_to_internal_storage`,
    data: {
      user_id,
      location_items: pending_pos_to_go
    }
  }).then(({ data }) => {
    const { status, message } = data || {};
    if (status === 200) {
      notification.success({
        message: 'SAVE PENDING POS',
        description: message || 'Pending Pos Saved',
        top: 65
      });
      dispatch({ type: 'PENDING_POS_SAVED_SUCCESS' })
      return { status }
    } else {
      notification.error({
        message: 'SAVE PENDING POS',
        description: message || 'Pending Pos Saved',
        top: 65
      });
      dispatch({ type: 'PENDING_POS_SAVED_FAILED' });
      return { status }
    }
  }).catch((error) => {
    notification.error({
      message: "SAVE PENDING POS",
      description: error.message || 'Pending Pos Saved Failed',
      top: 65,
    });
    dispatch({ type: 'PENDING_POS_SAVED_FAILED' });
    return { status: 404 }
  })
}

export const resetPersistedState = () => (dispatch) => {
  dispatch({ type: 'RESET_PERSISTED_STATE' })
}

export const updateTrackingNumber = (pending_po_index_arriveds_id, tracking_number) => (dispatch) => {
  dispatch({ type: 'UPDATE_TRACKING_NUMBER_REQUEST' });

  return axios({
    method: 'PATCH',
    url: `/api/v2/pending_po_index_arriveds/${pending_po_index_arriveds_id}`,
    params: {
      tracking_number
    }
  }).then(({ data }) => {
    const { message, success } = data || {};
    if (success) {
      return dispatch({ type: 'UPDATE_TRACKING_NUMBER_SUCCESS' })
    } else {
      notification.error({
        message: 'TRACKING NUMBER',
        description: message || 'Failed to Update',
        top: 65
      });
      return dispatch({ type: 'UPDATE_TRACKING_NUMBER_FAILED' })
    }
  }).catch((error) => {
    notification.error({
      message: 'TRACKING NUMBER',
      description: error.message || 'Failed to Update',
      top: 65
    });
    return dispatch({ type: 'UPDATE_TRACKING_NUMBER_FAILED' })
  })

}