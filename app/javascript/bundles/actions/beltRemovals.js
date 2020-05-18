import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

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

export const setScanFilter = ({ shipment_id, fnskus }) => (dispatch, getState) => {
  const { filters } = getState().beltRemovals;
  let filterIndex = findIndex(filters, { field: 'shipment_id' });
  if (filterIndex === -1) {
    if (shipment_id) {
      filters.push({
        field: 'shipment_id',
        operator: '=',
        value: shipment_id
      });
    }
  } else if (shipment_id) {
    filters[filterIndex].value = shipment_id;
  } else if (!shipment_id) {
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

export const removeFromBelt = (id) => (dispatch) => {
  dispatch({ type: 'REMOVE_WORKORDER_FROM_BELT_REQUEST' });
  return axios({
    method: 'PUT',
    url: `/api/v2/outbound_shipments/${id}/remove_from_belt`
  })
    .then(() => {
      notification.success({
        message: 'REMOVE FROM BELT',
        description: 'Sucessfully Removed From Belt'
      });

      dispatch({ type: 'REMOVE_WORKORDER_FROM_BELT_SUCCESS' });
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
