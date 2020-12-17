import axios from 'axios';
import { findIndex, findKey, extend, get } from 'lodash';
import { notification } from 'antd';


export const getPendingPos = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().allOrders.pagination;
  const { filters, sortOptions } = getState().allOrders;
  dispatch({ type: 'GET_PENDING_POS_DETAILS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/pending_pos`,
    params: {
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_PENDING_POS_DETAILS_SUCCESS', payload: data })).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET PENDING POS DETAILS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_PENDING_POS_DETAILS_FAILED' });
  });
};
export const setPosDateRangeFilter = (startDate, endDate) => (dispatch, getState) => {
  const { filters } = getState().allOrders;
  const startIndex = findIndex(filters, { field: 'created_at', operator: '>' });
  const endIndex = findIndex(filters, { field: 'created_at', operator: '<' });
  if (!startDate && !endDate) {
    filters.splice(startIndex, 1);
    const index = findIndex(filters, { field: 'created_at', operator: '<' });
    filters.splice(index, 1);

    return dispatch({ type: 'SET_FILTERS_PENDING_POS_DETAILS', payload: { filters } });
  }
  const startdate = startDate.format('YYYY-MM-DD 00:00:00');
  const enddate = endDate.format('YYYY-MM-DD 23:59:59');
  if (startIndex === -1) {
    if (startDate) {
      filters.push({
        field: 'created_at',
        operator: '>',
        value: startdate
      });
    }
    if (endDate) {
      filters.push({
        field: 'created_at',
        operator: '<',
        value: enddate
      });
    }
  } else if (startDate && endDate) {
    filters[startIndex].value = startdate;
    filters[endIndex].value = enddate;
  }
  dispatch({ type: 'SET_FILTERS_PENDING_POS_DETAILS', payload: { filters } });
};
export const getVendors = () => (dispatch) => {
  dispatch({ type: 'GET_VENDORS_FOR_PENDING_POS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices/vendors'
  }).then(({ data }) => {
    const { vendors } = data;
    return dispatch({ type: 'GET_VENDORS_FOR_PENDING_POS_SUCCESS', payload: vendors });
  }).catch((error) => {
    notification.error({
      message: 'GET VENDORS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDORS_FOR_PENDING_POS_FAILED' });
  });
};

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_PENDING_POS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/users/all_users'
  }).then(({ data }) => {
    const { users } = data;
    return dispatch({ type: 'GET_USERS_FOR_PENDING_POS_SUCCESS', payload: users });
  }).catch((error) => {
    notification.error({
      message: 'GET USERS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_USERS_FOR_PENDING_POS_FAILED' });
  });
};

export const setSortOptions = (sortOptions) => (dispatch, getState) => {
  dispatch({ type: 'SET_SORT_OPTIONS_PENDING_POS_DETAILS', payload: { sortOptions } });
};

export const setVendorNameFilter = (vendorId) => (dispatch, getState) => {
  const { filters } = getState().allOrders;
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
  dispatch({ type: 'SET_FILTERS_PENDING_POS_DETAILS', payload: { filters } });
};

export const setUserNameFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().allOrders;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: '=',
        value: userId
      });
      const filterVendor = findIndex(filters, { field: 'vendor_id' });
      if (filterVendor !== -1) {
        filters.splice(filterVendor, 1);
      }
    }
  } else if (userId) {
    filters[filterIndex].value = userId;
    const filterVendor = findIndex(filters, { field: 'vendor_id' });
    if (filterVendor !== -1) {
      filters.splice(filterVendor, 1);
    }
  } else if (!userId) {
    filters.splice(filterIndex, 1);
    const filterVendor = findIndex(filters, { field: 'vendor_id' });
    if (filterVendor !== -1) {
      filters.splice(filterVendor, 1);
    }
  }
  dispatch({ type: 'SET_FILTERS_PENDING_POS_DETAILS', payload: { filters } });
};

export const deletePendingPO = (id) => (dispatch) => {
  dispatch({ type: 'DELETE_PENDING_POS_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/pending_pos/${id}`
  }).then(({ data }) => {
    const { success, message} = data;

    if (success === false) {
      notification.error({
        message: 'DELETE PENDING PO',
        description: message,
        top: 65
      });

      return dispatch({ type: 'DELETE_PENDING_POS_FAILED' });
    }

    notification.success({
      message: 'DELETE PENDING PO',
      description: 'pending po deleted successfully',
    });

    return dispatch({
      type: 'DELETE_PENDING_POS_SUCCESS',
      payload: data
    });
  })
    .catch((error) => {
      notification.error({
        message: 'DELETE PENDING PO',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'DELETE_PENDING_POS_FAILED' });
    });
};

export const updateOrderId = (id, orderId) => (dispatch) => {
  dispatch({ type: 'UPDATE_PENDING_POS_REQUEST' });
  return axios({
    method: 'put',
    url: `/api/v2/pending_po_indices/${id}`,
    params: {
      pending_po_index: {
        order_id: orderId
      }
    }
  }).then(({ data }) => {
    const { success, pending_po_index } = data;
    if (success) {
      return dispatch({ type: 'UPDATE_PENDING_POS_SUCCESS', payload: { pending_po: pending_po_index } });
    }
    return dispatch({ type: 'UPDATE_PENDING_POS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE PENDING POS FAILED',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'UPDATE_PENDING_POS_FAILED' });
  });
};

export const updatePendingPos = ({ id, updateObj }) => (dispatch) => {
  dispatch({ type: 'UPDATE_PENDING_POS_REQUEST' });
  return axios({
    method: 'put',
    url: `/api/v2/pending_pos/${id}`,
    params: {
      id,
      pending_po: JSON.stringify({ ...updateObj })
    }
  }).then(({ data }) => {
    const { success, pending_po } = data;

    if (success) {
      return dispatch({ type: 'UPDATE_PENDING_POS_SUCCESS', payload: { pending_po } });
    }
    return dispatch({ type: 'UPDATE_PENDING_POS_FAILED' });
  }).catch((error) => {
      notification.error({
        message: 'UPDATE PENDING POS FAILED',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'UPDATE_PENDING_POS_FAILED' });
    });
};
  export const setPosStatusFilter = (status) => (dispatch, getState) => {
    const { filters } = getState().allOrders;
    const filterIndex = findIndex(filters, { field: 'status' });
    if (filterIndex === -1) {
      if (status || status === 0) {
        filters.push({
          field: 'status',
          operator: '=',
          value: status
        });
      }
    } else if (status || status === 0) {
      filters[filterIndex].value = status;
    } else if (!status) {
      filters.splice(filterIndex, 1);
    }
  
    dispatch({ type: 'SET_FILTERS_PENDING_POS_DETAILS', payload: { filters } });
  };
  export const setKeywordFilter = (keyword) => (dispatch, getState) => {
    const { filters } = getState().allOrders;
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
    dispatch({ type: 'SET_FILTERS_PENDING_POS_DETAILS', payload: { filters } });
  };

  export const setPageNumber = (pageNumber) => (dispatch) => {
    dispatch({ type: 'SET_PAGINATION_PENDING_POS_DETAILS', payload: { pageNumber } });
  };
  
  export const setPageSize = (pageSize) => (dispatch) => {
    dispatch({ type: 'SET_PAGINATION_PENDING_POS_DETAILS', payload: { pageSize } });
  };