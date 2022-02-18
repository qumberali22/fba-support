import axios from 'axios';
import { notification } from 'antd';
import { findIndex } from "lodash";
import { ORDER_ITEM_STATES } from '../../constants/aoStatus';
export const getOrders = () => (dispatch, getState) => {
  const { currentUser: { authToken }, orders: { pagination, filters } } = getState();
  dispatch({ type: 'FETCHING_ORDERS_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/all/?pagenum=${pagination.page_num}&perpage=${pagination.per_page}`,
    params: { filters: JSON.stringify( filters || [] )},
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: orders, count: total, counts } = data || {};
      return dispatch({ type: 'FETCHING_ORDERS_SUCCESS', payload: { orders, total, counts } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Suppliers FAILED',
      description: error.message || 'Fetching Suppliers Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_ORDERS_FAILED' });
    return { error };
  })
}

export const getStats = (dates) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'FETCHING_STATS_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/stats`,
    params: { dates: JSON.stringify(dates || {}) },
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { stats: dataStats } = data || {};
      const stats = [
        {name: "Total Orders", value: dataStats.total},
        {name: "New Orders", value: dataStats.new},
        {name: "Verify Match", value: dataStats.verifyMatch},
        {name: "Retryable", value: dataStats.inQueue},
        {name: "Fulfilled", value: dataStats.processed},
        {name: "Shipped", value: dataStats.shipped},
        {name: "Cancelled", value: dataStats.cancelled},
        {name: "Refunded", value: dataStats.refunded},
        {name: "Errors", value: dataStats.issue}
      ]
      return dispatch({ type: 'FETCHING_STATS_SUCCESS', payload: { stats } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Suppliers FAILED',
      description: error.message || 'Fetching Suppliers Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_STATS_FAILED' });
    return { error };
  })
}

export const markCompleted = (data) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'ORDER_COMPLETE_REQUEST' })
  return axios({
    method: 'POST',
    data: data,
    url: `${process.env.AO_API_URL}/order/mark-completed`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'ORDER_COMPLETE_SUCCESS' });
    }
  }).catch((error) => {
    notification.error({
      message: 'Mark completed FAILED',
      description: error.message || 'Mark completed Failed',
      top: 65
    });
    dispatch({ type: 'ORDER_COMPLETE_FAILED' });
    return { error };
  })
}

export const getOrderItemInfo = (id) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'FETCHING_ORDER_ITEM_INFO_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/item/info/${id}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { info } = data || {};
      return dispatch({ type: 'FETCHING_ORDER_ITEM_INFO_SUCCESS', payload: { infoData: info } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Suppliers FAILED',
      description: error.message || 'Fetching Suppliers Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_ORDER_ITEM_INFO_FAILED' });
    return { error };
  })
}

export const getTrackingInfo = (id) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'FETCHING_TRACKING_INFO_REQUEST' })
  return axios({
    method: 'POST',
    data: { orderId: id},
    url: `${process.env.AO_API_URL}/order/get-tracking-info`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { data: infoData } = data || {};
      return dispatch({ type: 'FETCHING_TRACKING_INFO_SUCCESS', payload: { trackingInfoData: infoData } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Tracking Info FAILED',
      description: error.message || 'Fetching Tracking Info Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_TRACKING_INFO_FAILED' });
    return { error };
  })
}
export const getOrderAddress = (id) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'FETCHING_ORDER_ADDRESS_REQUEST' })
  return axios({
    method: 'POST',
    data: { orderItemId: id },
    url: `${process.env.AO_API_URL}/order/get-order-address`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { data: infoData } = data || {};
      return dispatch({ type: 'FETCHING_ORDER_ADDRESS_SUCCESS', payload: { orderAddressData: infoData } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Order Address FAILED',
      description: error.message || 'View Order Address Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_ORDER_ADDRESS_FAILED' });
    return { error };
  })
}

export const verifyMatch = (activeMatchId, sourceType) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'VERIFY_MATCH_REQUEST' })
  return axios({
    method: 'POST',
    data: { id: activeMatchId, sourceType },
    url: `${process.env.AO_API_URL}/order/item/verify-match`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'VERIFY_MATCH_SUCCESS' });
    }
  }).catch((error) => {
    notification.error({
      message: 'Verify Match FAILED',
      description: error.message || 'Verify Match Failed',
      top: 65
    });
    dispatch({ type: 'VERIFY_MATCH_FAILED' });
    return { error };
  })
}


export const exportOrders = (processingDate) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  const params = {
    processingDate: JSON.stringify(processingDate)
  }
  const getQueryString = (p) => {
    const esc = encodeURIComponent;
    return Object.keys(p)
      .map(k => `${esc(k)}=${esc(params[k])}`)
      .join('&');
  };
  fetch(
    `${process.env.AO_API_URL}/order/export-orders?${getQueryString(params)}`, {
      headers:{ 'Authorization': `Bearer ${authToken}` }
    }).then((response) => response.blob())
    .then((blob) => {
      var _url = window.URL.createObjectURL(blob);
      var fileLink = document.createElement('a');
      fileLink.href = _url;
      fileLink.download = 'orders.csv';
      fileLink.click();
  }).catch((err) => {
    console.log(err);
  });
}

export const setPageNum = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PAGE_NO', payload: { page_num } })
}

export const addToFilters = ({field, operator, value}) => (dispatch, getState) => {
  const { filters } = getState().orders;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex === -1) {
    if (field) {
      filters.push({ field, operator, value });
    }
  } else if (field) {
    filters[filterIndex].value = value;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'ADD_TO_FILTERS', payload: { filters } })
}

export const resetFilters = () => (dispatch) => {
  dispatch({ type: 'RESET_ORDERS_FILTERS', payload: { filters: [] } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PER_PAGE', payload: { per_page } })
}

export const updateOrderItem = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATING_ORDERS_REQUEST' });
  return axios({
    method: 'PATCH',
    data: reqData,
    url: `${process.env.AO_API_URL}/order/update-order-item`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      notification.success({
        message: 'Updating Order',
        description: 'Successfully Updated Order',
        top: 65
      });
      return dispatch({ type: 'UPDATING_ORDERS_SUCCESS' });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'Updating Order FAILED',
      description: message || 'Updating Order Failed',
      top: 65
    });
    dispatch({ type: 'UPDATING_ORDERS_FAILED' });
    return { error };
  });
};

export const updateOrder = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATING_ORDERS_REQUEST' });
  return axios({
    method: 'PATCH',
    data: reqData,
    url: `${process.env.AO_API_URL}/order/update-order`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { success } = data;
      return dispatch({ type: 'UPDATING_ORDERS_SUCCESS', payload: success });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message, success} = data || {};
    dispatch({ type: 'UPDATING_ORDERS_FAILED' });
    return { payload: { message, success } };
  });
};
