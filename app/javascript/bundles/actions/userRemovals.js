import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getUserRemovals = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().userRemovals.pagination;
  const { filters, sortOptions } = getState().userRemovals;
  dispatch({ type: 'GET_USER_REMOVALS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/fba_removal_shipments/get_records',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_USER_REMOVALS_SUCCESS', payload: data });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'Get Removal Orders',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_USER_REMOVALS_FAILED' });
  });
};

export const saveReListing = (id, new_asin, new_sku, assign_to_same_shipments) => (dispatch) => {
  dispatch({ type: 'SAVE_RELISTING_REQUEST' });
  
  return axios({
    method: 'post',
    url: `/api/v2/fba_removal_shipments/${id}/relist`,
    params: {
      new_asin,
      new_sku,
      assign_to_same_shipments
    }
  }).then(({ data }) => {
    const { message, success } = data;

    if (success) {
      notification.success({
        message: 'RE LISTING',
        description: message,
        top: 65
      });
      return dispatch({ type: 'SAVE_RELISTING_SUCCESS' });
    } else {
      notification.warning({
        message: 'RE LISTING',
        description: message,
        top: 65
      });
      return dispatch({ type: 'SAVE_RELISTING_FAILED' });
    }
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

    return dispatch({ type: 'SAVE_RELISTING_FAILED' });
  });
}

export const updateRemovalShipment = (id, field, value) => (dispatch) => {
  dispatch({ type: 'UPDATE_USER_REMOVAL_REQUEST' });
  
  return axios({
    method: 'patch',
    url: `/api/v2/fba_removal_shipments/${id}`,
    params: {
      fba_removal_shipment: {
        [field]: value
      }
    }
  }).then(({ data }) => {
    const { status } = data;
    if (status === 200) {
      return dispatch({ type: 'UPDATE_USER_REMOVAL_SUCCESS' });
    }

    notification.error({
      message: 'UPDATE REMOVAL',
      description: 'Unable to update !',
      top: 65
    });

    return dispatch({ type: 'UPDATE_USER_REMOVAL_FAILED' });

  }).catch((error) => {
    notification.error({
      message: 'UPDATE REMOVAL ORDER',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_REMOVAL_ORDER_FAILED' });
  });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().userRemovals;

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

  dispatch({ type: 'SET_FILTERS_USER_REMOVALS', payload: { filters } });
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_USER_REMOVALS', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_USER_REMOVALS', payload: { pageSize } });
}

export const lookupExistingListing = (asin) => (dispatch) => {
  dispatch({ type: 'SEARCH_RELIST_ASIN' });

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

      return dispatch({ type: 'SEARCH_RELIST_ASIN_SUCCESS', payload: { relist_sku: sku } });
    }

    return dispatch({ type: 'SEARCH_RELIST_ASIN_FAILED', payload: { relist_sku: '' } });
  }).catch(() => {
    return dispatch({ type: 'SEARCH_RELIST_ASIN_FAILED', payload: { relist_sku: '' } });
  });
}

export const clearRelistSKU = () => (dispatch) => {
  return dispatch({ type: 'SEARCH_RELIST_ASIN_SUCCESS', payload: { relist_sku: '' } });
}

export const sendToPO = (id) => (dispatch) => {
  dispatch({ type: 'ADD_TO_PO_REQUEST' });

  return axios({
    method: 'post',
    url: `/api/v2/fba_removal_shipments/${id}/add_to_po`
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      notification.success({
        message: 'Add To PO',
        description: message,
        top: 65
      });
      return dispatch({ type: 'ADD_TO_PO_SUCCESS' });
    }

    notification.warning({
      message: 'Add To PO',
      description: message,
      top: 65
    });
    return dispatch({ type: 'ADD_TO_PO_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Add To PO',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'ADD_TO_PO_FAILED' });
  });
};