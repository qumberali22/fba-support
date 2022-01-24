import axios from 'axios';
import { notification } from 'antd';
import { findIndex } from 'lodash'

export const getOrders = () => (dispatch, getState) => {
  const { currentUser: { authToken, id }, dropShipOrders: { pagination, filters } } = getState();
  console.log("🚀 ~ file: ordersDropShip.js ~ line 33 ~ getOrders ~ authToken", authToken)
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
    }
    notification.error({
      message: 'GETTING ORDERS FAILED',
      description: 'Getting Orders failed',
      top: 65
    })
    return dispatch({ type: 'GETTING_ORDERS_FAILED' });
  })
    .catch((error) => {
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

export const combinedStats = () => (dispatch) => {

  // dispatch({ type: 'FETCH_COMBINED_STATS_REQUEST' });

  // return axios({
  //   method: 'GET',
  //   url: '/api/v2/drop_ships/combine_stats'
  // }).then(({ data }) => {
  //   const { success, combine_stats } = data || {}
  //   if (success) {
  //     return dispatch({ type: 'FETCH_COMBINED_STATS_SUCCESS', payload: { combine_stats } })
  //   } else {
  //     notification.error({
  //       message: 'GETTING COMBINE STATS FAILED',
  //       description: 'Cannot get the combined stats',
  //       top: 65
  //     });
  //     return dispatch({ type: 'FETCH_COMBINED_STATS_FAILED' })
  //   }
  // }).catch((error) => {
  //   const { response } = error || {};
  //   const { data } = response || {};
  //   const { message } = data || {};

  //   notification.error({
  //     message: 'GETTING COMBINE STATS FAILED',
  //     description: message || error.message || 'Cannot get the combined stats',
  //     top: 65
  //   });

  //   return dispatch({ type: 'FETCH_COMBINED_STATS_FAILED' })
  // })
}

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

  dispatch({ type: 'SET_FILTER_DROP_SHIPS', payload: { filters } })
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

  dispatch({ type: 'SET_FILTER_DROP_SHIPS', payload: { filters } })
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

  dispatch({ type: 'SET_FILTER_DROP_SHIPS', payload: { filters } })
}

export const updateStatus = (some) => (dispatch, getState) => {
  const user_stat = some['creditCardValue'] ? { credit_card: some['creditCardValue'] } : { user_status: some['dropDownValue'] };
  const mws_order = Object.keys(user_stat).map((status) => {
    if (status.includes('credit_card')) {
      return {
        credit_card: user_stat['credit_card']
      }
    } else {
      return {
        user_status: user_stat['user_status']
      }
    }
  });
  dispatch({ type: 'UPDATE_ROW_STATUS_REQUEST' });

  return axios({
    method: 'PATCH',
    url: `/api/v2/drop_ships/update_user_status_and_card`,
    data: {
      mws_order_item_id: some['mws_order_item_id'],
      mws_order_item: JSON.stringify(mws_order[0])
    }
  }).then(({ data }) => {
    const { status, message } = data || {};
    if (status) {
      notification.success({
        message: 'STATUS UPDATE SUCCESSFULL',
        description: message || 'Status has been successfully updated',
        top: 65
      });
      return dispatch({ type: 'UPDATE_ROW_STATUS_SUCCESS', payload: { status } })
    } else {
      notification.error({
        message: 'STATUS UPDATE FAILED',
        description: message || 'Status cannot be updated',
        top: 65
      });
      return dispatch({ type: 'UPDATE_ROW_STATUS_FAILED', payload: { status: false } })
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'STATUS UPDATE FAILED',
      description: message || error.message || 'Status cannot be updated',
      top: 65
    });
    return dispatch({ type: 'UPDATE_ROW_STATUS_FAILED', payload: { status: false } })

  })
}