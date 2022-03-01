import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getPurchaseOrderDetails = (fetchFromAmazon) => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().purchaseOrderDetails.pagination;
  const { filters, sortOptions, reOrderSuggestionDays, vendorId, uploadedOrReorders } = getState().purchaseOrderDetails;
  dispatch({ type: 'GET_PURCHASE_ORDER_DETAILS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/purchase_orders/${vendorId}/by_vendor`,
    params: {
      page: (pageNumber || 1),
      per: (pageSize || 25),
      days_of_sale: reOrderSuggestionDays,
      uploaded_or_reorders: uploadedOrReorders,
      fetch_from_api: fetchFromAmazon,
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_PURCHASE_ORDER_DETAILS_SUCCESS', payload: data })).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET PENDING ORDER DETAILS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_PURCHASE_ORDER_DETAILS_FAILED' });
  });
};

export const getFeedJobs = (vendorId) => (dispatch) => {
  dispatch({ type: 'GET_FEED_JOBS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/feeds/by_vendor',
    params: {
      vendor_id: vendorId
    }
  }).then(({ data }) => dispatch({ type: 'GET_FEED_JOBS_SUCCESS', payload: data })).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET FEED JOBS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_FEED_JOBS_FAILED' });
  });
};

export const createFeedJob = (vendorId, mailTo, purhchaseOrderIds) => (dispatch) => {
  dispatch({ type: 'CREATE_FEED_JOBS_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/feeds',
    params: {
      vendor_id: vendorId,
      mail_to: mailTo,
      purchase_order_ids: purhchaseOrderIds
    }
  }).then(({ data }) => {
    const { message, status } = data;
    notification.success({
      message: 'CONFIRM PO',
      description: message,
      top: 65
    });
    return dispatch({ type: 'CREATE_FEED_JOBS_SUCCESS', payload: status });
  }).catch((error) => {
    notification.error({
      message: 'CONFIRM PO',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CREATE_FEED_JOBS_FAILED' });
  });
};

export const deleteFeedJob = (feedId) => (dispatch) => {
  dispatch({ type: 'DELETE_FEED_JOBS_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/feeds/${feedId}`
  }).then(({ data }) => {
    const { message } = data;
    notification.success({
      message: 'DELETE FEED JOBS',
      description: message,
      top: 65
    });
    return dispatch({ type: 'DELETE_FEED_JOBS_SUCCESS' });
  }).catch((error) => {
    notification.error({
      message: 'DELETE FEED JOBS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'DELETE_FEED_JOBS_FAILED' });
  });
};

export const getFeedJobProcessedItems = (feedId) => (dispatch) => {
  dispatch({ type: 'GET_PROCESSED_FEED_ITEMS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/feeds/${feedId}/pos`
  }).then(({ data }) => {
    const { status } = data;
    if (status !== 200) {
      const { message } = data;
      notification.warning({
        message: 'GET PROCESSED FEED ITEMS',
        description: message,
        top: 65
      });
      return dispatch({ type: 'GET_PROCESSED_FEED_ITEMS_FAILED' });
    }
    const { feed_pos: processedFeedItems } = data;
    return dispatch({ type: 'GET_PROCESSED_FEED_ITEMS_SUCCESS', payload: processedFeedItems });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET PROCESSED FEED ITEMS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_PROCESSED_FEED_ITEMS_FAILED' });
  });
};

export const getBase64Image = (imageUrl) => (dispatch) => {
  dispatch({ type: 'GET_BASE_64_IMAGE_REQUEST' });
  return axios({
    method: 'get',
    url: imageUrl || '/assets/no-image.png',
    responseType: 'arraybuffer'
  }).then(({ data }) => {
    const base64Image = Buffer.from(data, 'binary').toString('base64');
    return dispatch({ type: 'GET_BASE_64_IMAGE_SUCCESS', payload: { base64Image } });
  }).catch(() => dispatch({ type: 'GET_BASE_64_IMAGE_FAILED' }));
};

export const clearValidatedOrderItems = () => (dispatch) => {
  dispatch({ type: 'CLEAR_VALIDATED_ORDER_ITEMS' });
};

export const clearStoragePOItems = () => (dispatch) => {
  dispatch({ type: 'CLEAR_STORAGE_PO_ITEMS' });
};

export const setUploadedOrReorders = (uploadedOrReorders) => (dispatch) => {
  dispatch({ type: 'SET_UPLOADED_OR_REORDERS', payload: { uploadedOrReorders } });
};

export const setReOrderSuggestionDays = (reOrderSuggestionDays) => (dispatch) => {
  dispatch({ type: 'SET_REORDER_SUGGESTION_DAYS', payload: { reOrderSuggestionDays } });
};

export const setVendorId = (vendorId) => (dispatch) => {
  dispatch({ type: 'SET_VENDOR_ID', payload: { vendorId } });
};

export const clearPendingPoIndex = () => (dispatch) => {
  dispatch({ type: 'CLEAR_PENDING_PO_INDEX' });
};

export const validateOrderItemsForConfirmation = (purchaseOrderItemIds) => (dispatch) => {
  dispatch({ type: 'VALIDATE_SELECTED_ITEMS_FOR_ORDER_CONFIRMATION_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/purchase_orders/check_purchase_order',
    data: {
      purchase_order_ids: purchaseOrderItemIds
    }
  }).then(({ data }) => {
    const { success, message, po_items: poItems } = data;
    if (success) {
      if (message) {
        notification.warning({
          top: 65,
          duration: 0,
          message: 'VALIDATE SELECTED ITEMS FOR ORDER CONFIRMATION',
          description: message
        });
      } else {
        notification.success({
          top: 65,
          message: 'VALIDATE SELECTED ITEMS FOR ORDER CONFIRMATION',
          description: 'Successfully validated the selected po items!'
        });
      }

      return dispatch({ type: 'VALIDATE_SELECTED_ITEMS_FOR_ORDER_CONFIRMATION_SUCCESS', payload: { validatedOrders: poItems, success } });
    }
    notification.warning({
      top: 65,
      duration: 0,
      message: 'VALIDATE SELECTED ITEMS FOR ORDER CONFIRMATION',
      description: message
    });
    return dispatch({ type: 'VALIDATE_SELECTED_ITEMS_FOR_ORDER_CONFIRMATION_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'VALIDATE SELECTED ITEMS FOR ORDER CONFIRMATION',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'VALIDATE_SELECTED_ITEMS_FOR_ORDER_CONFIRMATION_FAILED' });
  });
};

export const refreshPurchaseOrderItems = (purchaseOrderItemIds) => (dispatch) => {
  dispatch({ type: 'REFRESH_PURCHASE_ORDER_ITEMS_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/purchase_orders/refresh',
    params: {
      purchase_order_ids: purchaseOrderItemIds
    }
  }).then(({ data }) => {
    const { success, message, purchase_orders } = data || {};
    if (success) {
      notification.success({
        message: 'REFRESH PURCHASE ORDER ITEMS',
        description: 'PO items refreshed successfully',
        top: 65
      });
      dispatch({ type: 'REFRESH_PURCHASE_ORDER_ITEMS_SUCCESS' });
      return purchase_orders;
    }
    notification.warning({
      message: 'REFRESH PURCHASE ORDER ITEMS',
      description: message,
      top: 65
    });
    return dispatch({ type: 'REFRESH_PURCHASE_ORDER_ITEMS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'REFRESH PURCHASE ORDER ITEMS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'REFRESH_PURCHASE_ORDER_ITEMS_FAILED' });
  });
};

export const refreshAllPoItems = ({ vendorId }) => (dispatch) => {
  return axios({
    method: 'post',
    url: '/api/v2/purchase_orders/refresh_all',
    params: {
      vendor_id: vendorId
    }
  }).then(({ data }) => {
    const { success, message, last_refreshed_at } = data || {};
    if (success) {
      notification.success({
        message: 'REFRESH ALL PURCHASE ORDER ITEMS',
        description: message,
        top: 65
      });
    }
    else {
      notification.warning({
        message: 'REFRESH ALL PURCHASE ORDER ITEMS',
        description: message,
        top: 65
      });
    }
    return last_refreshed_at;
  }).catch((error) => {
    notification.error({
      message: 'REFRESH ALL PURCHASE ORDER ITEMS',
      description: error.message,
      top: 65
    });
  });
};

export const deletePurchaseOrderItems = (purchaseOrderItemIds) => (dispatch) => {
  dispatch({ type: 'DELETE_PURCHASE_ORDER_ITEMS_REQUEST' });

  return axios({
    method: 'delete',
    url: '/api/v2/purchase_orders/multi_delete',
    params: {
      purchase_order_ids: purchaseOrderItemIds
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      notification.success({
        message: 'DELETE PURCHASE ORDER ITEMS',
        description: 'PO items deleted successfully',
        top: 65
      });
      return dispatch({ type: 'DELETE_PURCHASE_ORDER_ITEMS_SUCCESS' });
    }
    notification.error({
      message: 'DELETE PURCHASE ORDER ITEMS',
      description: 'PO items could not be deleted successfully',
      top: 65
    });
    return dispatch({ type: 'DELETE_PURCHASE_ORDER_ITEMS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'DELETE PURCHASE ORDER ITEMS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'DELETE_PURCHASE_ORDER_ITEMS_FAILED' });
  });
};

export const sendPurchaseOrderConfirmEmail = (pendingPoIndexId, purchaseOrderPDF) => (dispatch) => {
  dispatch({ type: 'PURCHASE_ORDER_CONFRIM_EMAIL_REQUEST' });

  const byteString = atob(purchaseOrderPDF.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);

  for (let i = 0; i < byteString.length; i += 1) {
    ia[i] = byteString.charCodeAt(i);
  }

  const blob = new Blob([ia], {
    type: 'application/pdf'
  });

  const data = new FormData();
  data.append('file', blob);

  return axios({
    method: 'post',
    url: `/api/v2/pending_po_indices/${pendingPoIndexId}/send_email`,
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    data
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      notification.success({
        message: 'Purchase Order Confirm Email',
        description: 'Sent successfully !',
        top: 65
      });
      return dispatch({ type: 'PURCHASE_ORDER_CONFRIM_EMAIL_SUCCESS' });
    }

    notification.error({
      message: 'Purchase Order Confirm Email',
      description: 'Unable to sent email.',
      top: 65
    });
    return dispatch({ type: 'PURCHASE_ORDER_CONFRIM_EMAIL_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Purchase Order Confirm Email',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'PURCHASE_ORDER_CONFRIM_EMAIL_FAILED' });
  });
};

export const createPurchaseOrder = (
  purchaseOrderItemIds,
  defaultCompanyAddress,
  defaultVendorAddress,
  vendorId
) => (dispatch, getState) => {
  const { po_name, invoice_number } = getState().purchaseOrderDetails;
  dispatch({ type: 'SEND_UNGATED_ORDER_ITEMS_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/purchase_orders/skip_gated',
    data: {
      purchase_orders: JSON.stringify(purchaseOrderItemIds),
      ship_to_address_id: defaultCompanyAddress,
      ship_from_address_id: defaultVendorAddress,
      vendor_id: vendorId,
      po_code: po_name,
      invoice_number,
      for_storage: false
    }
  }).then(({ data }) => {
    const { success, pending_po_index: pendingPoIndex, message } = data;

    if (success) {
      notification.success({
        message: 'CREATE PURCHASE ORDER',
        description: 'PO created successfully !',
        top: 65
      });
      return dispatch({ type: 'SEND_UNGATED_ORDER_ITEMS_SUCCESS', payload: { success, pendingPoIndex } });
    }
    notification.error({
      message: 'CREATE PURCHASE ORDER',
      description: message || 'PO items could not be confirmed successfully',
      top: 65
    });
    return dispatch({ type: 'SEND_UNGATED_ORDER_ITEMS_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'CREATE PURCHASE ORDER',
      description: message || error.message,
      top: 65
    });

    return dispatch({ type: 'SEND_UNGATED_ORDER_ITEMS_FAILED' });
  });
};

export const setStoragePurchaseOrders = (data) => (dispatch, getState) => {
  return dispatch({ type: 'SET_STORAGE_PURCHASE_ORDERS', payload: { storagePurchaseOrders: data } });
};

export const createStoragePurchaseOrder = (
  purchaseOrderItemIds,
  defaultCompanyAddress,
  defaultVendorAddress,
  vendorId
) => (dispatch, getState) => {
  const { po_name, invoice_number } = getState().purchaseOrderDetails;
  dispatch({ type: 'SEND_UNGATED_ORDER_ITEMS_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/purchase_orders/skip_gated',
    data: {
      purchase_orders: JSON.stringify(purchaseOrderItemIds),
      ship_to_address_id: defaultCompanyAddress,
      ship_from_address_id: defaultVendorAddress,
      vendor_id: vendorId,
      po_code: po_name,
      invoice_number,
      for_storage: true
    }
  }).then(({ data }) => {
    const { success, pending_po_index: pendingPoIndex, message } = data;

    if (success) {
      notification.success({
        message: 'CREATE STORAGE PURCHASE ORDER',
        description: 'Storage PO created successfully !',
        top: 65
      });
      return dispatch({ type: 'SEND_UNGATED_ORDER_ITEMS_SUCCESS', payload: { success, pendingPoIndex } });
    }
    notification.error({
      message: 'CREATE PURCHASE ORDER',
      description: message || 'PO items could not be confirmed successfully',
      top: 65
    });
    return dispatch({ type: 'SEND_UNGATED_ORDER_ITEMS_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'CREATE PURCHASE ORDER',
      description: message || error.message,
      top: 65
    });

    return dispatch({ type: 'SEND_UNGATED_ORDER_ITEMS_FAILED' });
  });
};

export const clearUpdatedRow = () => (dispatch) => {
  dispatch({ type: 'CLEAR_UPDATED_ROW_FOR_PURCHASE_ORDER' });
};

export const updatePurchaseOrder = (
  purchaseOrderItemId,
  type,
  columnName,
  updatedValue
) => (dispatch) => {
  dispatch({ type: 'UPDATE_PURCHASE_ORDER_ITEM_REQUEST' });
  const hashToBeUpdated = {
    [columnName]: updatedValue
  };
  const params = {};
  params[type] = hashToBeUpdated;

  return axios({
    method: 'post',
    url: `/api/v2/purchase_orders/${purchaseOrderItemId}/edit_item`,
    params
  }).then(({ data }) => {
    const { success, purchase_order: updatedPurchaseOrder } = data;
    if (success) {
      notification.success({
        message: 'UPDATE PURCHASE ORDER ITEM',
        description: 'PO items updated successfully',
        top: 65
      });
      return dispatch({ type: 'UPDATE_PURCHASE_ORDER_ITEM_SUCCESS', payload: { updatedPurchaseOrder } });
    }
    notification.error({
      message: 'UPDATE PURCHASE ORDER ITEM',
      description: 'PO items could not be updated successfully',
      top: 65
    });
    return dispatch({ type: 'UPDATE_PURCHASE_ORDER_ITEM_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE PURCHASE ORDER ITEM',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_PURCHASE_ORDER_ITEM_FAILED' });
  });
};

export const updatePOItem = ({
  purchaseOrderItemId,
  columnName,
  updatedValue
}) => (dispatch) => {
  dispatch({ type: 'UPDATE_PURCHASE_ORDER_ITEM_REQUEST' });
  const purchase_order = {
    [columnName]: updatedValue
  };

  return axios({
    method: 'patch',
    url: `/api/v2/purchase_orders/${purchaseOrderItemId}`,
    params: {
      purchase_order
    }
  }).then(({ data }) => {
    const { success, po: updatedPurchaseOrder } = data;
    if (success) {
      notification.success({
        message: 'UPDATE PURCHASE ORDER ITEM',
        description: 'PO items updated successfully',
        top: 65
      });
      return dispatch({ type: 'UPDATE_PURCHASE_ORDER_ITEM_SUCCESS', payload: { updatedPurchaseOrder } });
    }
    notification.error({
      message: 'UPDATE PURCHASE ORDER ITEM',
      description: 'PO items could not be updated successfully',
      top: 65
    });
    return dispatch({ type: 'UPDATE_PURCHASE_ORDER_ITEM_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE PURCHASE ORDER ITEM',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_PURCHASE_ORDER_ITEM_FAILED' });
  });
};

export const confirmPurchaseOrderItems = (
  purchaseOrderItemIds,
  defaultCompanyAddress,
  defaultVendorAddress
) => (dispatch) => {
  dispatch({ type: 'CONFIRM_PURCHASE_ORDER_ITEMS_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/purchase_orders/send_pending',
    params: {
      purchase_order_ids: purchaseOrderItemIds,
      ship_to_address_id: defaultCompanyAddress,
      ship_from_address_id: defaultVendorAddress
    }
  }).then(({ data }) => {
    const {
      success,
      message, po_items: poItems,
      pending_po_index: pendingPoIndex
    } = data;
    if (success) {
      notification.success({
        message: 'CONFIRM PURCHASE ORDER ITEMS',
        description: message,
        top: 65
      });
      return dispatch({ type: 'CONFIRM_PURCHASE_ORDER_ITEMS_SUCCESS', payload: { poItems, pendingPoIndex } });
    }
    notification.warning({
      message: 'CONFIRM PURCHASE ORDER ITEMS',
      description: message,
      top: 65
    });
    return dispatch({ type: 'CONFIRM_PURCHASE_ORDER_ITEMS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'CONFIRM PURCHASE ORDER ITEMS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CONFIRM_PURCHASE_ORDER_ITEMS_FAILED' });
  });
};

export const getCompanyAddresses = (companyId) => (dispatch) => {
  dispatch({ type: 'GET_COMPANY_ADDRESSES_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/addresses/${companyId}/company_addresses`
  }).then(({ data }) => {
    const { status, addresses } = data;
    if (status === 200) {
      return dispatch({ type: 'GET_COMPANY_ADDRESSES_SUCCESS', payload: addresses });
    }
    notification.warning({
      message: 'GET COMPANY ADDRESSES',
      description: 'Error in fetching company addresses',
      top: 65
    });
    return dispatch({ type: 'GET_COMPANY_ADDRESSES_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'GET COMPANY ADDRESSES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_COMPANY_ADDRESSES_FAILED' });
  });
};

export const getVendorAddresses = (vendorId) => (dispatch) => {
  dispatch({ type: 'GET_VENDOR_ADDRESSES_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/addresses/${vendorId}/vendor_addresses`
  }).then(({ data }) => {
    const { status, addresses } = data;
    if (status === 200) {
      return dispatch({ type: 'GET_VENDOR_ADDRESSES_SUCCESS', payload: addresses });
    }
    notification.warning({
      message: 'GET VENDOR ADDRESSES',
      description: 'Error in fetching vendor addresses',
      top: 65
    });
    return dispatch({ type: 'GET_VENDOR_ADDRESSES_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'GET VENDOR ADDRESSES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDOR_ADDRESSES_FAILED' });
  });
};

export const saveCompanyAddress = ({
  companyId,
  title,
  city,
  addressTwo,
  addressOne,
  zipcode,
  stateProvince,
  country
}) => (dispatch) => {
  dispatch({ type: 'SAVE_COMPANY_ADDRESSES_REQUEST' });
  const address = {
    title,
    address_line_1: addressOne,
    address_line_2: addressTwo,
    city,
    zipcode,
    state_or_province: stateProvince,
    country
  };
  return axios({
    method: 'post',
    url: '/api/v2/addresses/create_company_address',
    params: {
      id: companyId,
      address
    }
  }).then(({ data }) => {
    const { status, messages, message } = data;
    if (status === 200) {
      notification.success({
        message: 'SAVE COMPANY ADDRESSES',
        description: message,
        top: 65
      });
      return dispatch({ type: 'SAVE_COMPANY_ADDRESSES_SUCCESS' });
    }

    let description = message;
    if (messages && messages.length) {
      description = messages.toString();
    }

    notification.warning({
      message: 'SAVE COMPANY ADDRESSES',
      description,
      top: 65
    });
    return dispatch({ type: 'SAVE_COMPANY_ADDRESSES_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'SAVE COMPANY ADDRESSES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'SAVE_COMPANY_ADDRESSES_FAILED' });
  });
};

export const saveVendorAddress = ({
  vendorId,
  title,
  city,
  addressTwo,
  addressOne,
  zipcode,
  stateProvince,
  country
}) => (dispatch) => {
  dispatch({ type: 'SAVE_VENDOR_ADDRESSES_REQUEST' });
  const address = {
    title,
    address_line_1: addressOne,
    address_line_2: addressTwo,
    city,
    zipcode,
    state_or_province: stateProvince,
    country
  };
  return axios({
    method: 'post',
    url: '/api/v2/addresses/create_vendor_address',
    params: {
      id: vendorId,
      address
    }
  }).then(({ data }) => {
    const { status, messages, message } = data;
    if (status === 200) {
      notification.success({
        message: 'SAVE VENDOR ADDRESSES',
        description: message,
        top: 65
      });
      return dispatch({ type: 'SAVE_VENDOR_ADDRESSES_SUCCESS' });
    }
    notification.warning({
      message: 'SAVE VENDOR ADDRESSES',
      description: messages.toString(),
      top: 65
    });
    return dispatch({ type: 'SAVE_VENDOR_ADDRESSES_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'SAVE VENDOR ADDRESSES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'SAVE_VENDOR_ADDRESSES_FAILED' });
  });
};

export const clearReducerState = () => (dispatch) => {
  dispatch({ type: 'CLEAR_PURCHASE_ORDERS_DETAILS_STATE' });
};

export const setSelectedItems = (selectedItems) => (dispatch) => {
  dispatch({ type: 'SET_SELECTED_ITEMS_PO_DETAILS_PAGE', payload: selectedItems });
};

export const clearSelectedItems = () => (dispatch) => {
  dispatch({ type: 'CLEAR_SELECTED_ITEMS_PO_DETAILS_PAGE' });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().purchaseOrderDetails;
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

  dispatch({ type: 'SET_FILTERS_PURCHASE_ORDER_DETAILS', payload: { filters } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PURCHASE_ORDER_DETAILS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PURCHASE_ORDER_DETAILS', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_PURCHASE_ORDER_DETAILS', payload: { sortOptions } });
};

export const getExportPurchaseOrderDetails = (vendorId, without_pagination) => (dispatch, getState) => {
  const { filters, reOrderSuggestionDays } = getState().purchaseOrderDetails;
  dispatch({ type: 'GET_EXPORT_PURCHASE_ORDER_DETAILS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/purchase_orders/${vendorId}/by_vendor`,
    params: {
      without_pagination,
      days_of_sale: reOrderSuggestionDays,
      filters_hash: {
        filters: (filters || [])
      }
    }
  })
    .then(({ data }) => {
      const { purchase_orders } = data || {};
      dispatch({ type: 'GET_EXPORT_PURCHASE_ORDER_DETAILS_SUCCESS' });

      return { purchaseOrders: purchase_orders };
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET PENDING ORDER DETAILS',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_EXPORT_PURCHASE_ORDER_DETAILS_FAILED' });
      return { error };
    });
};

export const setPoName = (value) => (dispatch) => {
  dispatch({ type: 'SET_PO_NAME', payload: { po_name: value } })
}

export const setInvoiceValue = (value) => (dispatch) => {
  dispatch({ type: 'SET_INVOICE_NAME', payload: { invoice_number: value } })
}

export const validatePoCode = (vendor_id, po_code) => (dispatch) => {
  dispatch({ type: 'VALIDATE_PO_CODE_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/vendors/${vendor_id}/checking_po_code`,
    params: {
      po_code
    }
  }).then(({ data }) => {
    const { tag, success, message } = data || {};
    if (success) {
      dispatch({ type: 'VALIDATE_PO_CODE_SUCCESS' });
      return { tag, message, success }
    } else {
      dispatch({ type: 'VALIDATE_PO_CODE_FAILED' });
      return { tag, message, success }
    }
  }).catch((error) => {

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'Validate PO #',
      description: message || error.message || 'Failed to validate PO #',
      top: 65
    })
    dispatch({ type: 'VALIDATE_PO_CODE_FAILED' });
    return { error: error?.response?.data }
  })
}

export const getIpiStorageInformation = () => (dispatch) => {
  dispatch({ type: 'GET_IPI_STORAGE_INFORMATION_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/own_information/ipi_storage_information'
  }).then(({ data }) => {
    const { own_information } = data || {};
    const {
      total_standard_storage,
      total_oversize_storage,
      total_clothing_storage,
      total_footwear_storage,
      used_standard_storage,
      used_oversize_storage,
      used_clothing_storage,
      used_footwear_storage,
      last_updated_at
    } = own_information || {};

    const ipiStorageInformation = {
      total_standard_storage,
      total_oversize_storage,
      total_clothing_storage,
      total_footwear_storage,
      used_standard_storage,
      used_oversize_storage,
      used_clothing_storage,
      used_footwear_storage,
      last_updated_at
    };
    dispatch({ type: 'GET_IPI_STORAGE_INFORMATION_SUCCESS', payload: { ipiStorageInformation } });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GET IPI STORAGE INFORMATION',
      description: message || error.message || 'Something went wrong !',
      top: 65
    });
    dispatch({ type: 'GET_IPI_STORAGE_INFORMATION_FAILED' });
  })
}

export const updateIpiLimitsForStorage = (ipiStorageInfo) => (dispatch) => {
  dispatch({ type: 'UPDATE_IPI_LIMITS_FOR_STORAGE_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/own_information/update_ipi_limits_for_storage',
    params: {
      ...ipiStorageInfo
    }
  }).then(({ data }) => {
    const { own_information } = data || {};
    const {
      total_standard_storage,
      total_oversize_storage,
      total_clothing_storage,
      total_footwear_storage,
      used_standard_storage,
      used_oversize_storage,
      used_clothing_storage,
      used_footwear_storage,
      last_updated_at
    } = own_information || {};

    const ipiStorageInformation = {
      total_standard_storage,
      total_oversize_storage,
      total_clothing_storage,
      total_footwear_storage,
      used_standard_storage,
      used_oversize_storage,
      used_clothing_storage,
      used_footwear_storage,
      last_updated_at
    };
    dispatch({ type: 'UPDATE_IPI_LIMITS_FOR_STORAGE_SUCCESS', payload: { ipiStorageInformation } });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPDATE IPI STORAGE LIMITS',
      description: message || error.message || 'Something went wrong !',
      top: 65
    });
    dispatch({ type: 'UPDATE_IPI_LIMITS_FOR_STORAGE_FAILED' });
  })
}

export const saveAttachedEmails = (vendorId, emails) => (dispatch) => {
  dispatch({ type: 'SAVE_ATTACHED_EMAILS_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/purchase_orders/refresh_all',
    params: {
      vendor_id: vendorId,
      emails
    }
  }).then(({ data }) => {
    const { success, message } = data || {};
    if (success) {
      notification.success({
        message: 'SAVE ATTACHED EMAILS',
        description: message || 'Successfully Attached',
        top: 65
      });
      return dispatch({ type: 'SAVE_ATTACHED_EMAILS_SUCCESS', payload: { success } });
    }

    notification.error({
      message: 'SAVE ATTACHED EMAILS',
      description: message || 'Failed To Save',
      top: 65
    });
    return dispatch({ type: 'SAVE_ATTACHED_EMAILS_FAILED', payload: { success } });
  }).catch((error) => {
    notification.error({
      message: 'SAVE ATTACHED EMAILS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'SAVE_ATTACHED_EMAILS_FAILED', payload: { success: false } });
  });
}
