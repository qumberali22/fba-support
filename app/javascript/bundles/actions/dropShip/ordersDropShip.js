import axios from 'axios';
import { notification } from 'antd';
import { findIndex } from 'lodash'

export const getOrders = () => (dispatch, getState) => {
  const { pagination, filters } = getState().dropShipOrders;
  const { page_no, per_page } = pagination;
  dispatch({ type: 'GETTING_ORDERS_REQUEST' })
  return axios({
    method: "GET",
    url: "/api/v2/drop_ships/orders",
    params: {
      page_no: (page_no || 1),
      per_page: (per_page || 25),
      filters_hash: {
        filters: (filters || [])
      }
    }
  })
    .then(({ data }) => {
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

export const setPageNumber = (page_no) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PAGE_NO_PAGINATION', payload: { page_no } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PER_PAGE_PAGINATION', payload: { per_page } })
}

export const resetPurchaseCost = (id, value) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_RETAILER_PURCHASE_COST_REQUEST' });
  return axios({
    method: 'PUT',
    url: `/api/v2/mws_order_items/${id}`,
    params: {
      mws_order_item: {
        retailer_purchase_cost: value
      }
    }
  })
    .then(({ data }) => {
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
  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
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