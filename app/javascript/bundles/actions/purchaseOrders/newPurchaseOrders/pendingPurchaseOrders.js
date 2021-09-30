import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getPendingPurchaseOrders = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().pendingPurchaseOrders.pagination;
  const { filters, sortOptions } = getState().pendingPurchaseOrders;
  dispatch({ type: 'GET_PENDING_PURCHASE_ORDERS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || [])
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_PENDING_PURCHASE_ORDERS_SUCCESS', payload: data })).catch((error) => {
    if (axios.isCancel(error)) return;

    notification.error({
      message: 'GET PENDING PURCHASE ORDERS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_PENDING_PURCHASE_ORDERS_FAILED' });
  });
};

export const getBase64Image = (imageUrl) => (dispatch) => {
  dispatch({ type: 'GET_BASE_64_IMAGE_FOR_PENDING_PO_REQUEST' });
  return axios({
    method: 'get',
    url: imageUrl || '/assets/no-image.png',
    responseType: 'arraybuffer'
  }).then(({ data }) => {
    const base64Image = Buffer.from(data, 'binary').toString('base64');
    return dispatch({ type: 'GET_BASE_64_IMAGE_FOR_PENDING_PO_SUCCESS', payload: { base64Image } });
  }).catch(() => dispatch({ type: 'GET_BASE_64_IMAGE_FOR_PENDING_PO_FAILED' }));
};

export const getVendors = () => (dispatch) => {
  dispatch({ type: 'GET_VENDORS_FOR_PENDING_PURCHASE_ORDERS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices/vendors'
  }).then(({ data }) => {
    const { vendors } = data;
    return dispatch({ type: 'GET_VENDORS_FOR_PENDING_PURCHASE_ORDERS_SUCCESS', payload: vendors });
  }).catch((error) => {
    notification.error({
      message: 'GET VENDORS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDORS_FOR_PENDING_PURCHASE_ORDERS_FAILED' });
  });
};

export const setVendorNameFilter = (vendorId) => (dispatch, getState) => {
  const { filters } = getState().pendingPurchaseOrders;
  const filterIndex = findIndex(filters, { field: 'vendor_id' });
  if (filterIndex === -1) {
    if (vendorId) {
      filters.push({
        field: 'vendor_id',
        operator: '=',
        value: vendorId
      });
    }
  } else if (vendorId) {
    filters[filterIndex].value = vendorId;
  } else if (!vendorId) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_PENDING_PURCHASE_ORDERS', payload: { filters } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PENDING_PURCHASE_ORDERS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PENDING_PURCHASE_ORDERS', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_PENDING_PURCHASE_ORDERS', payload: { sortOptions } });
};

export const setPoStatusFilter = (status) => (dispatch, getState) => {
  const { filters } = getState().pendingPurchaseOrders;
  const filterIndex = findIndex(filters, { field: 'pending_status' });
  if (filterIndex === -1) {
    if (status || status === 0) {
      filters.push({
        field: 'pending_status',
        operator: '=',
        value: status
      });
    }
  } else if (status || status === 0) {
    filters[filterIndex].value = status;
  } else if (!status) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_PENDING_PURCHASE_ORDERS', payload: { filters } });
};

export const setDateFilter = (date) => (dispatch, getState) => {
  const { filters } = getState().pendingPurchaseOrders;
  const filterIndex = findIndex(filters, { field: 'created_at' });
  if (filterIndex === -1) {
    if (date) {
      filters.push({
        field: 'created_at',
        operator: '=',
        value: date
      });
    }
  } else if (date) {
    filters[filterIndex].value = date;
  } else if (!date) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_PENDING_PURCHASE_ORDERS', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().pendingPurchaseOrders;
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

  dispatch({ type: 'SET_FILTERS_PENDING_PURCHASE_ORDERS', payload: { filters } });
};

export const getShipplan = ({
  id,
  qty,
  labelType
}) => (dispatch, getState) => {

  const finalized_label_type = labelType.replace(/\s+/g, "_")

  const { switchValue, } = getState().pendingPurchaseOrders.pendingPoItemsHash;

  let data = {}
  data['label_type'] = finalized_label_type
  data['quantity'] = qty;
  if (switchValue) {
    data['are_cases_required'] = true;
  } else {
    data['are_cases_required'] = false;
  }

  dispatch({ type: 'GET_SHIPPLAN_FOR_PENDING_PURCHASE_ORDERS_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/pending_pos/${id}/create_ship_plan`,
    data
  })
    .then(({ data }) => {
      const { pending_po } = data || {};
      const { inbound_shipplan_items } = pending_po || {};

      dispatch({
        type: 'GET_SHIPPLAN_FOR_PENDING_PURCHASE_ORDERS_SUCCESS',
        payload: { shipplan: inbound_shipplan_items }
      });

      return { shipplan: inbound_shipplan_items };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET SHIPPLANE',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_SHIPPLAN_FOR_PENDING_PURCHASE_ORDERS_FAILED' });

      return { error };
    });
};

export const createShipmentForPO = ({ poId, transportContent }) => (dispatch) => {
  dispatch({ type: 'CREATE_SHIPMENT_FOR_PENDING_PURCHASE_ORDERS_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/inbound_shipments/create_from_ppo_plan`,
    data: {
      pending_po_id: poId,
      tranport_content_tmp: transportContent
    }
  })
    .then(({ data }) => {
      const { pending_po: pendingPo } = data || {};

      dispatch({
        type: 'CREATE_SHIPMENT_FOR_PENDING_PURCHASE_ORDERS_SUCCESS',
        payload: { pendingPo }
      });

      notification.success({
        message: 'CREATE BULK SHIPMENT',
        description: 'Shipment has been created successfully.',
        top: 65
      });

      return { pendingPo };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'CREATE BULK SHIPMENT',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'CREATE_SHIPMENT_FOR_PENDING_PURCHASE_ORDERS_FAILED' });
      return { error };
    });
};

export const addRemainingToShipment = ({ poIndexId, shipmentId }) => (dispatch) => {
  dispatch({ type: 'ADD_REMAINING_PO_TO_SHIPMENT_FOR_PENDING_PURCHASE_ORDERS_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/inbound_shipments/${shipmentId}/add_items_into_shipment_by_ppoi`,
    data: {
      "pending_po_index_id": poIndexId
    }
  })
    .then(({ data }) => {
      const { invalid_items, status, message } = data || {};
      let invalidItemsWithReason = [];
      let sampleTestError = '';
      if (status) {
        sampleTestError = invalid_items[0]?.reason;
        invalid_items.length > 0 && invalid_items.forEach(({ seller_sku, reason }) => {
          invalidItemsWithReason = [...invalidItemsWithReason, `${seller_sku}: ${reason}`]
        })

        sampleTestError = invalidItemsWithReason[0];
        const haveSameError = invalidItemsWithReason.filter((item) => {
          if (item == sampleTestError) {
            return item;
          }
        })

        if (haveSameError.length == invalidItemsWithReason.length) {

          notification.error({
            message: 'ERROR',
            description: sampleTestError || 'Cannot add all items to shipment',
            top: 65
          });
        } else {
          notification.error({
            message: 'ERROR',
            description: invalidItemsWithReason || 'Cannot add all items to shipment',
            top: 65

          })
        }

        invalidItemsWithReason.length > 0 ?
          dispatch({ type: 'ADD_REMAINING_PO_TO_SHIPMENT_FOR_PENDING_PURCHASE_ORDERS_FAILED' }) :
          dispatch({
            type: 'ADD_REMAINING_PO_TO_SHIPMENT_FOR_PENDING_PURCHASE_ORDERS_SUCCESS',
            payload: { invalidItems: invalid_items }
          })

        return { isAddedIntoShipment: false };
      } else {
        dispatch({
          type: 'ADD_REMAINING_PO_TO_SHIPMENT_FOR_PENDING_PURCHASE_ORDERS_SUCCESS',
          payload: { invalidItems: invalid_items }
        })

        notification.success({
          message: 'ADD REMAINING PO TO SHIPMENT',
          description: 'Items has been added successfully into existing Shipment',
          top: 65
        });

        return { isAddedIntoShipment: true };
      }

    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'ADD REMAINING PO TO SHIPMENT',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'ADD_REMAINING_PO_TO_SHIPMENT_FOR_PENDING_PURCHASE_ORDERS_FAILED' });

      return { error };
    });
};

export const addToExistingShipment = ({ poItemId, shipmentId }) => (dispatch) => {
  dispatch({ type: 'ADD_INTO_EXISTING_SHIPMENT_FOR_PENDING_PURCHASE_ORDERS_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/inbound_shipments/add_item_into_shipment_by_ppo`,
    data: {
      pending_po_id: poItemId,
      shipment_id: shipmentId
    }
  })
    .then(() => {
      dispatch({
        type: 'ADD_INTO_EXISTING_SHIPMENT_FOR_PENDING_PURCHASE_ORDERS_SUCCESS'
      });

      notification.success({
        message: 'ADD INTO EXISTING SHIPMENT',
        description: 'Item has been added successfully into existing Shipment.',
        top: 65
      });

      return { isAddedIntoShipment: true };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'ADD INTO EXISTING SHIPMENT',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'ADD_INTO_EXISTING_SHIPMENT_FOR_PENDING_PURCHASE_ORDERS_FAILED' });

      return { error };
    });
};

export const getPoIndex = ({ poIndexId }) => (dispatch) => {
  dispatch({ type: 'GET_PO_INDEX_FOR_PENDING_PURCHASE_ORDERS_REQUEST' });

  return axios({
    method: 'GET',
    url: `/api/v2/pending_po_indices/${poIndexId}/get_ppoi`,
    params: {
      filters_hash: {
        filters: []
      },
      page_num: 1,
      per_page: 500
    }
  })
    .then(({ data }) => {
      const { pending_po_index, pending_pos } = data || {};
      dispatch({
        type: 'GET_PO_INDEX_FOR_PENDING_PURCHASE_ORDERS_SUCCESS',
        payload: {
          pendingPos: pending_pos,
          pendingPoIndex: pending_po_index
        }
      });

      return {
        pendingPos: pending_pos,
        pendingPoIndex: pending_po_index
      };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET PO ITEMS',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_PO_INDEX_FOR_PENDING_PURCHASE_ORDERS_FAILED' });

      return { error };
    });
};

export const sendLabels = ({ poIndexId, to, cc, switchValue }) => (dispatch) => {
  dispatch({ type: 'SEND_SHIPMENT_LABELS_FOR_PENDING_PURCHASE_ORDERS_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/pending_po_indices/${poIndexId}/generate_labels_for_shipments`,
    data: {
      to_emails: [to],
      cc_emails: cc,
      are_cases_required: switchValue
    }
  })
    .then(() => {
      dispatch({ type: 'SEND_SHIPMENT_LABELS_FOR_PENDING_PURCHASE_ORDERS_SUCCESS' });

      notification.success({
        message: 'SEND LABELS',
        description: 'Lebels has been sent successfully.',
        top: 65
      });

      return { sentLabels: true };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'SEND LABELS',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'SEND_SHIPMENT_LABELS_FOR_PENDING_PURCHASE_ORDERS_FAILED' });

      return { error };
    });
};

export const getLabelStatus = ({ poIndexId }) => (dispatch) => {
  dispatch({ type: 'GET_LABEL_STATUS_FOR_PENDING_PURCHASE_ORDERS_REQUEST' });

  return axios({
    method: 'GET',
    url: `/api/v2/pending_po_indices/${poIndexId}/check_labels_status`
  })
    .then(({ data }) => {
      const { pending_po_index } = data || {};
      const { labels_status: labelsStatus, labels_error_message } = pending_po_index || {};
      dispatch({
        type: 'GET_LABEL_STATUS_FOR_PENDING_PURCHASE_ORDERS_SUCCESS',
        payload: { labelsStatus, labels_error_message }
      });

    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET LABEL STATUS',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_LABEL_STATUS_FOR_PENDING_PURCHASE_ORDERS_FAILED' });

      return { error };
    });
};

export const deleteGatedPo = ({ poId }) => (dispatch) => {
  dispatch({ type: 'DELETE_GATED_FOR_PENDING_PURCHASE_ORDERS_REQUEST' });

  return axios({
    method: 'DELETE',
    url: `/api/v2/pending_pos/${poId}`
  })
    .then(() => {
      dispatch({
        type: 'DELETE_GATED_FOR_PENDING_PURCHASE_ORDERS_SUCCESS',
      });

      notification.success({
        message: 'DELETE GATED ITEM',
        description: 'Gated item has been deleted successfully',
        top: 65
      });

      return { isDeleted: true }
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'DELETE GATED ITEM',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'DELETE_GATED_FOR_PENDING_PURCHASE_ORDERS_FAILED' });

      return { error };
    });
};

export const updateShipmentQty = ({ poId, shipmentId, qty }) => (dispatch) => {
  dispatch({ type: 'UPDATE_SHIPMENT_QTY_FOR_PENDING_PURCHASE_ORDERS_REQUEST' });


  return axios({
    method: 'PUT',
    url: `/api/v2/inbound_shipments/update_shipment_item_by_ppo`,
    data: {
      shipment_item_id: shipmentId,
      pending_po_id: poId,
      quantity: qty
    }
  })
    .then(({ data }) => {
      const { pending_po: pendingPo } = data || {};
      dispatch({
        type: 'UPDATE_SHIPMENT_QTY_FOR_PENDING_PURCHASE_ORDERS_SUCCESS',
        payload: { pendingPo }
      });

      notification.success({
        message: 'UPDATE SHIPMENT QTY',
        description: 'Shipment quantity has been updated successfully.',
        top: 65
      });

      return { pendingPo }
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'UPDATE SHIPMENT QTY',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'UPDATE_SHIPMENT_QTY_FOR_PENDING_PURCHASE_ORDERS_FAILED' });

      return { error };
    });
};

export const getShipmentItems = ({ id }) => (dispatch) => {
  dispatch({ type: 'GET_SHIPMENT_ITEMS_FOR_PENDING_PURCHASE_ITEMS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/inbound_shipments/${id}/inbound_shipment_items`
  })
    .then(({ data }) => {
      const { inbound_shipment_items: inboundShipmentItems } = data || {};
      dispatch({
        type: 'GET_SHIPMENT_ITEMS_FOR_PENDING_PURCHASE_ITEMS_SUCCESS',
        payload: { inboundShipmentItems }
      });
    })
    .catch((error) => {
      notification.error({
        message: 'GET SHIPMENT ITEMS',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_SHIPMENT_ITEMS_FOR_PENDING_PURCHASE_ITEMS_FAILED' });
    });
};

export const updateCaseQty = ({ id, key, value }) => (dispatch) => {
  dispatch({ type: 'UPDATE_CASE_QTY_FOR_PENDING_PURCHASE_ORDER_REQUEST' });

  return axios({
    method: 'put',
    url: `/api/v2/pending_pos/${id}/update_case_quantity`,
    data: {
      pending_po: JSON.stringify({
        [key]: value
      })
    }
  })
    .then(({ data }) => {
      dispatch({
        type: 'UPDATE_CASE_QTY_FOR_PENDING_PURCHASE_ORDER_SUCCESS'
      });

      notification.success({
        message: 'UPDATE CASE QUANTITY',
        description: 'Case quantity has been updated successfully',
        top: 65
      });

      return { isUpdated: true };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'UPDATE CASE QUANTITY',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'UPDATE_CASE_QTY_FOR_PENDING_PURCHASE_ORDER_FAILED' });
      return { isUpdated: false };
    });
};

export const setPendingPoName = (value, id) => (dispatch) => {
  dispatch({ type: 'UPDATE_PO_NAME_REQUEST' })
  return axios({
    method: "PUT",
    url: `/api/v2/pending_po_indices/${id}`,
    data: {
      pending_po_index: {
        po_code: value
      }
    }
  }).then(({ data }) => {
    const { success, pending_po_index, message } = data || {}
    if (success) {
      notification.success({
        message: 'UPDATE PO #',
        description: 'Completed Successfully',
        top: 65
      });
      return dispatch({ type: 'UPDATE_PO_NAME_SUCCESS', payload: { pending_po_index, success } })
    } else {
      notification.error({
        message: 'UPDATE PO #',
        description: message[0] || 'Failed To Upload',
        top: 65
      });
      return dispatch({ type: 'UPDATE_PO_NAME_FAILED', payload: { success: false } })
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPDATE PO #',
      description: message || error.message || 'Failed To Upload',
      top: 65
    });
    return dispatch({ type: 'UPDATE_PO_NAME_FAILED', payload: { success: false } })
  })
}

export const getAllBoxes = (inbound_shipment_id) => (dispatch, getState) => {

  const { boxNumber, boxSize } = getState().pendingPurchaseOrders.boxesPagination;

  dispatch({ type: 'ALL_BOXES_REQUEST' })

  return axios({
    method: 'GET',
    url: '/api/v2/s_boxes',
    params: {
      page_num: boxNumber || 1,
      per_page: boxSize || 10,
      inbound_shipment_id: inbound_shipment_id ? inbound_shipment_id : null,
      filters_hash: {
        filters: []
      }
    }
  }).then(({ data }) => {
    const { box } = data || {};
    return dispatch({ type: 'ALL_BOXES_SUCCESS', payload: { boxes: box } })
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GET BOXES',
      description: message || error.message || 'Failed To Get Boxes',
      top: 65
    });
    return dispatch({ type: 'ALL_BOXES_FAILED', })
  })
}

export const getBoxById = (box_id) => (dispatch, getState) => {
  const { defaultSelectedBox } = getState().pendingPurchaseOrders;
  let boxId = box_id ? box_id : defaultSelectedBox
  dispatch({ type: 'GET_BOX_ITEMS_REQUEST' })

  return axios({
    method: 'GET',
    url: `/api/v2/s_boxes/${boxId}`
  }).then(({ data }) => {
    const { box, message } = data || {};
    if (box) {
      const { id, box_items, package: current_box_package } = box;
      return dispatch({ type: 'GET_BOX_ITEMS_SUCCESS', payload: { current_box_id: id, current_box_data: box_items, current_box_package } })
    } else {
      notification.error({
        message: 'BOX ITEMS',
        description: message || 'No Box Found',
        top: 65
      });
      return dispatch({ type: 'GET_BOX_ITEMS_FAILED' })
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'BOX ITEMS',
      description: message || error.message || 'No Box Found',
      top: 65
    });
    return dispatch({ type: 'GET_BOX_ITEMS_FAILED' });
  })
}

export const createNewBox = (inbound_shipment_id, dimension_obj) => (dispatch) => {

  dispatch({ type: 'ADD_NEW_BUTTON_REQUEST' })

  return axios({
    method: 'POST',
    url: '/api/v2/s_boxes',
    data: {
      s_box: {
        inbound_shipment_id: inbound_shipment_id ? inbound_shipment_id : null
      },
      package: {
        ...dimension_obj
      }
    }
  }).then(({ data }) => {
    const { box, message } = data || {}
    if (box) {
      return dispatch({ type: 'ADD_NEW_BUTTON_SUCCESS', })
    } else {
      notification.error({
        message: 'ADD NEW BOX',
        description: message || 'Failed To Add a new Box',
        top: 65
      })
      return dispatch({ type: 'ADD_NEW_BUTTON_FAILED' })
    }
  }).catch((error) => {

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'ADD NEW BOX',
      description: message || error.message || 'Failed To Add a new Box',
      top: 65
    });
    return dispatch({ type: 'ALL_BOXES_FAILED' })
  })
}

export const addItemToBox = (box_items, box_id) => (dispatch) => {

  dispatch({ type: 'ADD_ITEM_TO_BOX_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/s_boxes/${box_id}/add_items_into_box`,
    data: {
      box_items
    }
  }).then(({ data }) => {
    console.log('this is the data: ', { data })
  }).catch((error) => {
    console.log('this is the error: ', { error })
  })
}

export const deleteBoxContent = (box_id, box_item_id) => (dispatch) => {

  dispatch({ type: 'DELETE_BOX_REQUEST' })

  return axios({
    method: 'DELETE',
    url: `/api/v2/s_boxes/${box_id}`,
    params: {
      box_item_id: box_item_id ? box_item_id : null
    }
  }).then(({ data }) => {
    return dispatch({ type: 'DELETE_BOX_SUCCESS' })
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'DELETE BOX',
      description: message || error.message || 'Failed To Delete the Box',
      top: 65
    });
    return dispatch({ type: 'DELETE_BOX_FAILED' })
  })
}

export const updateQuantity = (box_item_id, quantity) => (dispatch) => {

  dispatch({ type: 'UPDATE_QUANTITY_REQUEST' })


  return axios({
    method: 'PUT',
    url: '/api/v2/s_boxes/update_box_item_quantity',
    params: {
      box_item_id,
      quantity
    }
  }).then(({ data }) => {
    const { box_item, message } = data || {};
    if (box_item) {
      dispatch({ type: 'UPDATE_QUANTITY_SUCCESS' })
      return { updated: true }
    } else {
      notification.error({
        message: 'DELETE BOX',
        description: message || 'Failed To Update the Shipment Quantity',
        top: 65
      });
      return { updated: false }
    }
  }).catch((error) => {

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'DELETE BOX',
      description: message || error.message || 'Failed To Update the Shipment Quantity',
      top: 65
    });
    dispatch({ type: 'UPDATE_QUANTITY_FALSE' })
    return { updated: false }
  })
}

export const clearData = () => (dispatch) => {
  dispatch({ type: 'CLEAR_CURRENT_DATA' })
}

export const setBoxId = (box_id) => (dispatch) => {
  dispatch({ type: 'SET_CURRENT_BOX_ID', payload: { box_id } })
}

export const setSwitchValue = (switchValue, pendingPoIndexId) => (dispatch) => {
  dispatch({ type: 'SET_SWITCH_VALUE', payload: { switchValue } });

  return axios({
    method: 'PUT',
    url: `/api/v2/pending_po_indices/${pendingPoIndexId}`,
    params: {
      pending_po_index: {
        case_packed: switchValue
      }
    }
  }).then(({ data }) => {
    const { success, pending_po_index } = data || {}
    if (success) {
      return dispatch({ type: 'SET_SWITCH_VALUE_SUCCESS', payload: { pending_po_index } })
    } else {
      return dispatch({ type: 'SET_SWITCH_VALUE_FAILED' });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPDATE SWITCH',
      description: message || error.message || 'Failed To Update',
      top: 65
    });
    return dispatch({ type: 'SET_SWITCH_VALUE_FAILED' })
  })
}

export const setLableType = (label_type) => (dispatch) => {
  let replacedLabelType = label_type.replace(/\s/g, "_")
  dispatch({ type: 'SET_LABEL_TYPE', payload: { labelling_type: label_type ? replacedLabelType : '' } })
}

export const submitBoxContent = (inbound_shipment_id, are_cases_required) => (dispatch) => {

  dispatch({ type: 'SUBMIT_BOX_CONTENT_REQUEST' })

  return axios({
    method: 'POST',
    url: '/api/v2/s_boxes/submit_feed',
    data: {
      inbound_shipment_id,
      are_cases_required
    }
  }).then(({ data }) => {
    const { success, message } = data || {};
    if (success) {
      return dispatch({ type: 'SUBMIT_BOX_CONTENT_SUCCESS' })
    } else {
      notification.error({
        message: 'SUBMIT BOX CONTENT',
        description: message || 'Failed to Submit',
        top: 65
      })
      return dispatch({ type: 'SUBMIT_BOX_CONTENT_FAILED' })
    }
  }).catch(() => {

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'SUBMIT BOX CONTENT',
      description: message || error.message || 'Failed To Submit',
      top: 65
    });
    return dispatch({ type: 'SUBMIT_BOX_CONTENT_FAILED' })

  })
}

export const updateNumberOfBoxes = (noOfBoxes) => (dispatch) => {
  dispatch({
    type: 'UPDATE_NO_OF_BOXES',
    payload: { noOfBoxes }
  })
}

export const clearBoxData = () => (dispatch) => {
  dispatch({
    type: 'CLEAR_BOX_DATA'
  })
}

export const updateBoxDimensions = (package_id, dimension_obj) => (dispatch) => {
  dispatch({ type: 'UPDATE_SHIPMENT_BOX_DIMENSIONS_REQUEST' });
  
  return axios({
    method: 'PUT',
    url: `/api/v2/packages/${package_id}`,
    data: {
      package: {
       ...dimension_obj
      }
    }
  })
    .then(({ data }) => {
      const { pending_po: pendingPo } = data || {};
      console.log({Success_Data: data});
      dispatch({
        type: 'UPDATE_SHIPMENT_BOX_DIMENSIONS_SUCCESS',
        payload: { pendingPo }
      });

      notification.success({
        message: 'UPDATE SHIPMENT BOX DIMENSIONS',
        description: 'Shipment box dimensions has been updated successfully.',
        top: 65
      });

      return { pendingPo }
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'UPDATE SHIPMENT BOX DIMENSIONS',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'UPDATE_SHIPMENT_BOX_DIMENSIONS_FAILED' });

      return { error };
    });
}
