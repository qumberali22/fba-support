import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification, Tag } from 'antd';

export const getWorkOrders = () => (dispatch, getState) => {

  const { filters, sortOptions } = getState().beltRemovals;
  dispatch({ type: 'GET_WORK_ORDERS_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/outbound_shipments/list_work_order',
    params: {
      filters_hash: {
        filters: filters || [],
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    const { work_orders } = data;
    return dispatch({ type: 'GET_WORK_ORDERS_SUCCESS', payload: { work_orders } });
  }).catch((error) => {
    notification.error({
      message: 'Get WorkOrders',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_WORK_ORDERS_FAILED' });
  });
};

export const setScanFilter = (shipmentId, fnskus) => (dispatch, getState) => {
  const { filters } = getState().beltRemovals;
  let filterIndex = findIndex(filters, { field: 'shipment_id' });
  if (filterIndex === -1) {
    if (shipmentId) {
      filters.push({
        field: 'shipment_id',
        operator: '=',
        value: shipmentId
      });
    }
  } else if (shipmentId) {
    filters[filterIndex].value = shipment_id;
  } else if (!shipmentId) {
    filters.splice(filterIndex, 1);
  }
  filterIndex = findIndex(filters, { field: 'fnsku' });
  if (filterIndex === -1) {
    if (fnskus && fnskus.length) {
      filters.push({
        field: 'fnsku',
        operator: 'InList',
        value: fnskus
      });
    }
  } else if (fnskus && fnskus.length) {
    filters[filterIndex].value = fnskus;
  } else if (!fnskus || !fnskus.length) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_FOR_BELT_REMOVAL', payload: { filters } });
};

export const removeFromBelt = (id, removeQuantity) => (dispatch) => {
  dispatch({ type: 'REMOVE_WORKORDER_FROM_BELT_REQUEST' });
  return axios({
    method: 'PUT',
    url: `/api/v2/outbound_shipments/${id}/remove_from_belt`,
    params: {
      quantity: removeQuantity
    }
  })
    .then(({ data }) => {
      const { success, message, work_order } = data;
      if (success) {
        return dispatch({ type: 'REMOVE_WORKORDER_FROM_BELT_SUCCESS', payload: { success } });
      }

      notification.error({
        message: 'REMOVE FROM BELT',
        description: message
      });

      return dispatch({ type: 'REMOVE_WORKORDER_FROM_BELT_FAILED' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'REMOVE FROM BELT',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'REMOVE_WORKORDER_FROM_BELT_FAILED' });
    });
};
