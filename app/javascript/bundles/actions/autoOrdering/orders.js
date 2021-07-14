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
      const { getRes: orders, count: total } = data || {};
      return dispatch({ type: 'FETCHING_ORDERS_SUCCESS', payload: { orders, total } });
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
      const { stats: statsData } = data || {};
      const reTryableErrors = [
        ORDER_ITEM_STATES.LESS_STOCK,
        ORDER_ITEM_STATES.ITEM_OUT_OF_STOCK,
        ORDER_ITEM_STATES.OUT_OF_SELLING_QUANTITY_LIMIT,
        ORDER_ITEM_STATES.PAYMENT_ERROR,
        ORDER_ITEM_STATES.LOSING_MONEY,
        ORDER_ITEM_STATES.DELIVERY_DATE_LIMIT_EXCEEDED,
        ORDER_ITEM_STATES.INTERNAL_SERVER_ERROR,
        ORDER_ITEM_STATES.SIGN_IN_ERROR,
        ORDER_ITEM_STATES.MATCH_NOT_FOUND,
        ORDER_ITEM_STATES.NO_BILLING_ADDRESS,
        ORDER_ITEM_STATES.SQS_ERROR,
        ORDER_ITEM_STATES.OTHER_ERROR
      ];
      let totalCount = 0;
      let retryableCount = 0;
      let pushedToAoCount = 0;
      let fulfilledCount = 0;
      let asinNotfoundCount = 0;
      let errorCount = 0;
      statsData.forEach(element => {
        totalCount += parseInt(element.count);
        if(reTryableErrors.includes(element.aoStatus)){
          retryableCount += parseInt(element.count);
        } else if( element.aoStatus === ORDER_ITEM_STATES.PUSHED_TO_AO){
          pushedToAoCount += parseInt(element.count);
        } else if(element.aoStatus === ORDER_ITEM_STATES.FULFILLED) {
          fulfilledCount += parseInt(element.count);
        } else if(element.aoStatus === ORDER_ITEM_STATES.MATCH_NOT_FOUND) {
          asinNotfoundCount += parseInt(element.count);
        } else {
          errorCount += parseInt(element.count);
        }
      });
      const stats = [
        {name: "Total Orders", value: totalCount},
        {name: "Retryable", value: retryableCount},
        {name: "Pushed To AO", value: pushedToAoCount},
        {name: "Fulfilled", value: fulfilledCount},
        {name: "Asin Not Found", value: asinNotfoundCount},
        {name: "Errors", value: errorCount}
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

export const verifyMatch = (activeMatchId, asin) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'VERIFY_MATCH_REQUEST' })
  return axios({
    method: 'POST',
    data: { id: activeMatchId, asin },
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
  dispatch({ type: 'RESET_FILTERS', payload: { filters: [] } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PER_PAGE', payload: { per_page } })
}
