import axios from 'axios';
import { notification } from 'antd';
import { findIndex } from 'lodash'

export const getOrders = () => (dispatch, getState) => {
  const { currentUser: { authToken, id }, dropShipOrders: { pagination, filters } } = getState();
  dispatch({ type: 'GETTING_ORDERS_REQUEST' })
  return axios({
    method: "GET",
    url: `${process.env.AO_API_URL}/order/get-amazon-orders?pagenum=${pagination.page_no}&perpage=${pagination.per_page}`,
    params: { filters: JSON.stringify(filters || []) },
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    const { success } = data || {};
    if (success) {
      notification.success({
        message: 'GETTING ORDERS SUCCESS',
        description: 'Getting Orders successful',
        top: 65
      });

      return dispatch({ type: 'GETTING_ORDERS_SUCCESS', payload: data });
    } else {
      notification.error({
        message: 'GETTING ORDERS FAILED',
        description: 'Getting Orders failed',
        top: 65
      })
      return dispatch({ type: 'GETTING_ORDERS_FAILED' });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GETTING ORDERS FAILED',
      description: message || error.message,
      top: 65
    });

    dispatch({ type: 'GETTING_ORDERS_FAILED' })
  })
};

export const setPageNumber = (page_no) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PAGE_NO_PAGINATION', payload: { page_no } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PER_PAGE_PAGINATION', payload: { per_page } })
}

export const resetPurchaseCost = (id, value) => (dispatch) => {
  dispatch({ type: 'UPDATE_RETAILER_PURCHASE_COST_REQUEST' });
  return axios({
    method: 'PUT',
    url: `/api/v2/mws_order_items/${id}`,
    params: {
      mws_order_item: {
        retailer_purchase_cost: value
      }
    }
  }).then(({ data }) => {
    const { success, message, mws_order_item } = data;
    if (success === true) {
      notification.success({
        message: 'UPDATE RETAILER PURCHASE COST SUCCESS',
        description: message,
        tpop: 65
      })
      return dispatch({ type: 'UPDATE_RETAILER_PURCHASE_COST_SUCCESS', payload: { mws_order_item } });
    }

    notification.error({
      message: 'UPDATE RETAILER PURCHASE COST SUCCESS',
      description: message,
      top: 65
    })
    return dispatch({ type: 'UPDATE_RETAILER_PURCHASE_COST_FAILED' })

  })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};
      notification.error({
        message: 'UPDATE PURCHASE COST FAILS',
        description: message || error.message,
        top: 65
      });
      dispatch({ type: 'UPDATE_RETAILER_PURCHASE_COST_FAILED' })
    })
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().dropShipOrders;
  const filterIndex = findIndex(filters, { field: 'searchText' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'searchText',
        value: keyword
      })
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTER_FOR_DROP_SHIP_ORDERS', payload: { filters } })
}

export const setUserStatus = (userStatus) => (dispatch, getState) => {
  const { filters } = getState().dropShipOrders;
  const filterIndex = findIndex(filters, { field: 'user_status' });
  if (filterIndex === -1) {
    if (userStatus) {
      filters.push({
        field: 'user_status',
        value: userStatus
      })
    }
  } else if (userStatus) {
    filters[filterIndex].value = userStatus;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTER_FOR_DROP_SHIP_ORDERS', payload: { filters } })
}

export const setCancelledOrderFilter = (value) => (dispatch, getState) => {
  const { filters } = getState().dropShipOrders;
  const filterIndex = findIndex(filters, { field: 'aoCancelled' });
  if (filterIndex === -1) {
    if (value) {
      filters.push({
        field: 'aoCancelled',
        value
      })
    }
  } else if (value) {
    filters[filterIndex].value = value;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTER_FOR_DROP_SHIP_ORDERS', payload: { filters } })
}

export const setDateRange = (dateRange) => (dispatch, getState) => {
  const { filters } = getState().dropShipOrders;
  const filterIndex = findIndex(filters, { field: 'date_range' });
  if (filterIndex === -1) {
    if (dateRange && dateRange.length > 0) {
      filters.push({
        field: 'date_range',
        value: dateRange
      })
    }
  } else {
    if (dateRange && dateRange.length > 1) {
      filters[filterIndex].value = dateRange;
    } else if (!dateRange || dateRange.length === 0) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTER_FOR_DROP_SHIP_ORDERS', payload: { filters } })
}

export const updateOrderItem = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATING_DROP_SHIP_ORDER_ITEM_REQUEST' });
  return axios({
    method: 'PATCH',
    data: reqData,
    url: `${process.env.AO_API_URL}/order/update-order-item`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      notification.success({
        message: 'STATUS UPDATE SUCCESSFULL',
        description: 'Status has been successfully updated',
        top: 65
      });
      return dispatch({ type: 'UPDATING_DROP_SHIP_ORDER_ITEM_SUCCESS', payload: { success } });
    } else {
      notification.error({
        message: 'STATUS UPDATE FAILED',
        description: 'Status cannot be updated',
        top: 65
      });
      return dispatch({ type: 'UPDATING_DROP_SHIP_ORDER_ITEM_FAILED', payload: { success } })
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'STATUS UPDATE FAILED',
      description: message || 'Status cannot be updated',
      top: 65
    });
    dispatch({ type: 'UPDATING_DROP_SHIP_ORDER_ITEM_FAILED', payload: { success: false } });
    return { error };
  });
};

export const getSupplierSetting = () => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'FETCHING_SUPPLIER_SETTING_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/supplier_setting/all`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: setting } = data || {};
      return dispatch({ type: 'FETCHING_SUPPLIER_SETTING_SUCCESS', payload: { setting: setting[0] } });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'FETCHING Supplier Settings FAILED',
      description: message || 'Fetching Supplier Settings Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_SUPPLIER_SETTING_FAILED' });
    return { error };
  })
}

export const updateOrder = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATING_ORDER_REQUEST' });
  return axios({
    method: 'PATCH',
    data: reqData,
    url: `${process.env.AO_API_URL}/order/update-order`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    const { success } = data;
    return dispatch({ type: 'UPDATING_ORDER_SUCCESS', payload: { success } });
  }).catch((error) => {
    return dispatch({ type: 'UPDATING_ORDER_FAILED', payload: { success: false } });
  });
};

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
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'Mark completed FAILED',
      description: message || 'Mark completed Failed',
      top: 65
    });
    dispatch({ type: 'ORDER_COMPLETE_FAILED' });
    return { error };
  })
}

export const getNearestWarehouse = (email, zipCode) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'GET_WAREHOUSE_REQUEST' })
  return axios({
    method: 'POST',
    url: '/api/v2/affiliates/manager',
    data: {
      emails: [email]
    }
  }).then(({ data: { data: resData } }) => {
    const affiliateData = resData?.find(item => item.email == email);
    return axios({
      method: 'POST',
      url: `${process.env.AO_API_URL}/order/get-nearest-warehouse`,
      headers: {
        'Authorization': `Bearer ${authToken}`
      },
      data: { affiliateId: affiliateData?.affiliate_manager, zipCode }
    }).then(({ data }) => {
      const { response } = data;
      if (response) {
        return dispatch({ type: 'GET_WAREHOUSE_SUCCESS', payload: data });
      } else {
        notification.error({
          message: 'Get Warehouse Failed',
          description: 'Get Warehouse Failed',
          top: 65
        });
        return dispatch({ type: 'GET_WAREHOUSE_FAILED', payload: data });
      }
    }).catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};
      notification.error({
        message: 'Get Warehouse Failed',
        description: message || 'Get Warehouse Failed',
        top: 65
      });
      dispatch({ type: 'GET_WAREHOUSE_FAILED' });
      return { error };
    })
  })
}

export const updateSupplierOrder = (data) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATE_SUPPLIER_ORDER_REQUEST' })
  return axios({
    method: 'PATCH',
    data: data,
    url: `${process.env.AO_API_URL}/order/update-supplier-order`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      notification.success({
        message: 'Updating Supplier Order',
        description: 'Successfully Updated Supplier Order',
        top: 65
      });
      return dispatch({ type: 'UPDATE_SUPPLIER_ORDER_SUCCESS' });
    }
  }).catch((error) => {
    notification.error({
      message: 'UPDATE SUPPLIER ORDER FAILED',
      description: error.message || 'Update Supplier Order Failed',
      top: 65
    });
    dispatch({ type: 'UPDATE_SUPPLIER_ORDER_FAILED' });
    return { error };
  })
}

export const updateFinancialReport = (data) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATE_FINANCIAL_REPORT_REQUEST' })
  return axios({
    method: 'POST',
    url: '/api/v2/reports/financial_event_updation',
    data,
    headers: {
      'Authorization': `${authToken}`
    }
  }).then((data) => {
    if (data) {
      notification.success({
        message: 'Updating Financial Order',
        description: 'Successfully Updated Financial Report',
        top: 65
      });
      return dispatch({ type: 'UPDATE_FINANCIAL_REPORT_SUCCESS' });
    }
  }).catch((error) => {
    notification.error({
      message: 'UPDATE FINANCIAL REPORT FAILED',
      description: error.message || 'Update Financial Report Failed',
      top: 65
    });
    return dispatch({ type: 'UPDATE_FINANCIAL_REPORT_FAILED', payload: error });
  })
}
