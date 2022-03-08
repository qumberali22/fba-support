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

export const getCompanies = () => (dispatch, getState) => {
  const { filters, pagination } = getState().incommingPOs;
  const { page, perPage } = pagination || {};
  dispatch({ type: "INCOMMING_POS_GET_COMPANIES_REQUEST" });
  axios({
    method: "GET",
    url: "/api/v2/pending_po_indices/companies",
    params: {
      page: (page || 1),
      per_page: (perPage || 10),
      filters_hash: {
        filters: (filters || []),
      },
    },
  }).then(({ data }) => {
    const { companies } = data || {};
    dispatch({ type: "INCOMMING_POS_GET_COMPANIES_SUCCESS", payload: { companies } });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: "GET COMPANIES",
      description: message || error.message || 'Something went wrong !',
      top: 65,
    });
    return dispatch({ type: 'INCOMMING_POS_GET_COMPANIES_FAILED' })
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
  dispatch({ type: "SET_PAGE_NUMBER_FOR_INCOMMING_POS", payload: { page } });
};

export const setPageSize = (perPage) => (dispatch) => {
  dispatch({ type: "SET_PAGE_SIZE_FOR_INCOMMING_POS", payload: { perPage } });
};

export const setFilter = (field, keyword) => (dispatch, getState) => {
  const { filters } = getState().incommingPOs;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex !== -1) {
    if (!keyword) {
      filters.splice(filterIndex, 1);
    } else {
      filters[filterIndex].value = keyword;
    }
  } else if (keyword) {
    filters.push({ field, value: keyword });
  }
  dispatch({ type: 'SET_FILTER_FOR_INCOMMING_POS' });
};

export const clearFilters = () => (dispatch, getState) => {
  dispatch({ type: 'CLEAR_FILTERS_FOR_INCOMMING_POS' });
};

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

export const getPendingPoIndexes = (id, pending_po_id = null) => (dispatch) => {
  dispatch({ type: 'GET_PENDING_POS_ID_REQUEST' })
  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/${id}/pending_pos`,
    params: {
      pending_po_id
    }
  }).then(({ data }) => {
    const { pending_po_index, status, message, pending_pos } = data || {};
    if (status) {

      const objectsArr = pending_pos && pending_pos.map(({ vendoritem_id }, index) => {
        return {
          location_id: '',
          item_status: 'Excessive',
          sellable_quantity: '',
          unsellable_quantity: '',
          warehouse_id: '',
          storeditem_id: vendoritem_id
        }
      });
      if (pending_po_id !== null) {
        return dispatch({ type: 'UPDATE_SINGLE_PO', payload: { pending_pos } });

      }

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

export const savePendingPos = (id, location_id, sellable_quantity, unsellable_quantity) => (dispatch, getState) => {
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
    url: `/api/v2/pending_pos/${id}/add_items_to_internal_storage`,
    data: {
      location_id,
      sellable_quantity,
      unsellable_quantity
    }
  }).then(({ data }) => {
    const { status, success, message } = data || {};
    if (success) {
      notification.success({
        message: 'SAVE PENDING POS',
        description: message || 'Pending Pos Saved',
        top: 65
      });
      dispatch({ type: 'PENDING_POS_SAVED_SUCCESS' })
      return { success }
    } else {
      notification.error({
        message: 'SAVE PENDING POS',
        description: message || 'Pending Pos Saved',
        top: 65
      });
      dispatch({ type: 'PENDING_POS_SAVED_FAILED' });
      return { success }
    }
  }).catch((error) => {
    notification.error({
      message: "SAVE PENDING POS",
      description: error.message || 'Pending Pos Saved Failed',
      top: 65,
    });
    dispatch({ type: 'PENDING_POS_SAVED_FAILED' });
    return { success: false }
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

export const editHistoryGridColumns = (id, quantity, quantityType) => (dispatch) => {
  let params = {
    location_item: {}
  };

  if (quantityType == 'sellable_quantity') {
    params.location_item['sellable_quantity'] = quantity
  } else if (quantityType == 'unsellable_quantity') {
    params.location_item['unsellable_quantity'] = quantity;
  } else {
    params.location_item['location_id'] = quantity;
  }

  dispatch({ type: 'UPDATE_LOCATION_ITEM_REQUEST' });
  return axios({
    method: 'PUT',
    url: `/api/v2/location_items/${id}`,
    params
  }).then(({ data }) => {
    const { message, success } = data || {}
    if (success) {
      notification.success({
        message: 'LOCATION ITEM HISTORY',
        description: message || 'Updated Successfully',
        top: 65
      })
      return dispatch({ type: 'UPDATE_LOCATION_ITEM_SUCCESS' })
    } else {
      notification.error({
        message: 'LOCATION ITEM HISTORY',
        description: message || 'Failed to update',
        top: 65
      });
      return dispatch({ type: 'UPDATE_LOCATION_ITEM_FAILED' });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'LOCATION ITEM HISTORY',
      description: message || 'Failed to update',
      top: 65
    })
    return dispatch({ type: 'UPDATE_LOCATION_ITEM_FAILED' });
  })
}

export const deleteLocationItems = (id) => (dispatch) => {
  dispatch({ type: 'DELETE_LOCATION_ITEM_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/location_items/${id}`
  }).then(({ data }) => {
    const { success, message } = data || {};
    if (success) {
      notification.success({
        message: 'DELETE LOCATION ITEM',
        description: message || 'Delete Successfully',
        top: 65
      });
      return dispatch({ type: 'DELETE_LOCATION_ITEM_SUCCESS' })
    } else {
      notification.error({
        message: 'DELETE LOCATION ITEM',
        description: message || 'Failed to Delete Location Item',
        top: 65
      })
      return dispatch({ type: 'DELETE_LOCATION_ITEM_FAILED' })
    }

  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'DELETE LOCATION ITEM',
      description: message || error.message || 'Failed to Delete Location Item',
      top: 65
    })
    return dispatch({ type: 'DELETE_LOCATION_ITEM_FAILED' })
  })
}



export const getSavedHistory = (id) => (dispatch, getState) => {

  dispatch({ type: 'GET_SAVED_HISTORIES_REQUEST' })

  return axios({
    method: 'get',
    url: `/api/v2/pending_pos/${id}/received_history`,
  }).then(({ data }) => {
    const { location_items, success, message } = data || {};
    if (success) {
      return dispatch({ type: 'GET_SAVED_HISTORIES_SUCCESS', payload: { location_items } });
    } else {
      notification.error({
        message: 'GET HISTORY',
        description: message || 'Getting Histories Failed',
        top: 65
      });
      return dispatch({ type: 'GET_SAVED_HISTORIES_FAILED' })
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'GET HISTORY',
      description: message || error.message || 'Getting Histories Failed',
      top: 65
    })
    return dispatch({ type: 'GET_SAVED_HISTORIES_FAILED' })
  })
}

export const getAllUsers = () => (dispatch) => {
  dispatch({ type: 'INCOMMING_POS_GET_ALL_USERS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices/receiving_users'
  }).then(({ data }) => {
    const { success, users, message } = data || {};
    if (success) {
      return dispatch({ type: 'INCOMMING_POS_GET_ALL_USERS_SUCCESS', payload: { allusers: users } });
    } else {
      notification.error({
        message: 'GET ALL USERS',
        description: message || 'Failed',
        top: 65
      })
      return dispatch({ type: 'GET_ALL_USERS_FAILED' })
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'GET ALL USERS',
      description: message || error.message || 'Failed',
      top: 65
    })
    return dispatch({ type: 'GET_ALL_USERS_FAILED' })

  })
}


export const getUnitsRecord = () => (dispatch) => {
  dispatch({ type: 'GET_UNITS_RECORD_REQUEST' })


  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices/units_arrived_in_not_recieved_info',
  }).then(({ data }) => {

    const { records, success, total_records, message } = data || {};
    if (success) {
      dispatch({ type: 'GET_UNITS_RECORD_SUCCESS', payload: { units_record: records, total_units_records: total_records } });
      return { records_fetched: true }
    } else {
      notification.error({
        message: 'UNITS RECORDS',
        description: message || 'Failed to Get Records',
        top: 65
      });
      return dispatch({ type: 'GET_UNITS_RECORD_FAILED' })
    }

  }).catch((error) => {

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'UNITS RECORDS',
      description: message || error.message || 'Failed to Get Records',
      top: 65
    })
    return dispatch({ type: 'GET_UNITS_RECORD_FAILED' })
  })
}