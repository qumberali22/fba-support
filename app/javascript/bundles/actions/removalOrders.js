import axios from 'axios';
import { isEmpty, findIndex } from 'lodash';
import { notification } from 'antd';

export const getRemovalOrders = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().removal_orders.pagination;
  const { filters, sortOptions } = getState().removal_orders;
  dispatch({ type: 'GET_REMOVAL_ORDERS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/fba_removal_orders',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_REMOVAL_ORDERS_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'Get Removal Orders',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_REMOVAL_ORDERS_FAILED' });
  });
};

export const saveReListing = (id,new_asin,new_sku) => (dispatch, getState) => {
  dispatch({ type: 'SAVE_RELISTING_REQUEST' });
  
  return axios({
    method: 'post',
    url: `/api/v2/fba_removal_orders/${id}/relist`,
    params: {
      new_asin,
      new_sku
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

export const updateRemovalOrder = (id, field, value) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_REMOVAL_ORDER_REQUEST' });
  
  return axios({
    method: 'patch',
    url: `/api/v2/fba_removal_orders/${id}`,
    params: {
      
      [field]: value
    }
  }).then(({ data }) => {
    const { fba_removal_order } = data;
    if (!(isEmpty(fba_removal_order))){
      notification.success({
        message: 'UPDATE REMOVAL ORDER',
        description: 'Updated successfully!',
        top: 65
      });
      return dispatch({ type: 'UPDATE_REMOVAL_ORDER_SUCCESS', payload: fba_removal_order });
    }
    notification.warning({
      message: 'UPDATE REMOVAL ORDER',
      description: 'Update not successfull',
      top: 65
    });
    return dispatch({ type: 'UPDATE_REMOVAL_ORDER_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE REMOVAL ORDER',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_REMOVAL_ORDER_FAILED' });
  });
}

export const setReceivedQuantityFilter = (isFilterEnabled) => (dispatch, getState) => {
  const { filters } = getState().removal_orders;
  const filterIndex = findIndex(filters, { field: 'received_quantity'  });
  if (filterIndex === -1) {
    if (isFilterEnabled === true || isFilterEnabled === false) {
      filters.push({
        field: 'received_quantity',
        value: isFilterEnabled
      });
    }
  } else {
    if (isFilterEnabled === true || isFilterEnabled === false) {
      filters[filterIndex].value = isFilterEnabled;
    } else {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_REMOVAL_ORDERS', payload: { filters } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().removal_orders;

  const filterIndex = findIndex(filters, { field: 'keyword'  });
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

  dispatch({ type: 'SET_FILTERS_REMOVAL_ORDERS', payload: { filters } });
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_REMOVAL_ORDERS', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_REMOVAL_ORDERS', payload: { pageSize } });
}

export const clearUpdatedRow = () => (dispatch) => {
  dispatch({ type: 'CLEAR_UPDATED_ROW_FOR_INVOICE' });
}