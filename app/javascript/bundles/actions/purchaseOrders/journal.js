import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getJournals = (without_pagination = false) => (dispatch, getState) => {
  const { pagination, user_id, filters } = getState().journal;
  const { page_num, per_page } = pagination;
  dispatch({ type: 'FETCH_JOURNAL_REQUEST' });
  return axios({
    method: 'GET',
    url: '/api/v2/distro_charges/distro_history',
    params: {
      page_num: page_num || 1,
      per_page: per_page || 25,
      without_pagination,
      filters_hash: {
        filters: (filters || [])
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'FETCH_JOURNAL_SUCCESS', payload: data })
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET COMBINED ORDERS',
      description: error.message,
      top: 65
    });
  });
}

export const getUserList = () => (dispatch, getState) => {
  dispatch({ type: 'FETCH_USERS_LIST_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/pending_po_indices/users'
  })
    .then(({ data }) => {
      return dispatch({ type: 'FETCH_USERS_LIST_SUCCESS', payload: data })
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;

      notification.error({
        message: 'GET COMBINED ORDERS',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'FETCH_USERS_LIST_FAILED' })
    })
}
export const amountAdjustment = (adjustment_amount, adjustment_reason, po_code) => (dispatch) => {
  dispatch({ type: 'AMOUNT_ADJUSTMENT_REQUEST' });
  return axios({
    method: 'patch',
    url: `/api/v2/pending_po_indices/amount_adjsutment`,
    params: {
      adjustment_amount,
      adjustment_reason,
      po_code
    }
  })
    .then(({ data }) => {
      const { success, message } = data;
      if (success) {
        notification.success({
          message: 'AMOUNT ADJUSTMENT',
          description: message || "Adjustment Failed",
          top: 65
        });
        return dispatch({ type: 'AMOUNT_ADJUSTMENT_REQUEST_SUCCESS', payload: data });
      }
      else
        return dispatch({ type: 'AMOUNT_ADJUSTMENT_REQUEST_FAILED' });
    }).catch((error) => {

      const { response } = error;
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'AMOUNT ADJUSTMENT',
        description: message || error.message || 'Adjustment Failed',
        top: 65
      });
      return dispatch({ type: 'AMOUNT_ADJUSTMENT_REQUEST_FAILED' });
    })
}

export const setPage = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_PAGE_NUMBER_FOR_JOURNAL', payload: { page_num } });
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_PER_PAGE_FOR_JOURNAL', payload: { per_page } });
}
export const setUserIdFilter = (user_id) => (dispatch) => {
  dispatch({ type: 'SET_USER_ID', payload: { user_id } })
}


export const applyFilter = (keyword, field) => (dispatch, getState) => {
  const { filters } = getState().combinedOrders;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field,
        operator: '=',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_FOR_JOURNALS_PAGE', payload: { filters } });
}

export const getPaymentHistory = (pending_po_index_id, user_id) => (dispatch) => {
  dispatch({ type: 'GET_PYAMENT_HISTORY_REQUEST' })

  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/${pending_po_index_id}/payment_history`,
    params: {
      user_id: user_id ? user_id : null
    }
  }).then(({ data }) => {
    const { success, payment_history } = data || {};
    if (success) {
      return dispatch({ type: 'GET_PYAMENT_HISTORY_SUCCESS', payload: { journal_payment_history: payment_history } })
    } else {
      notification.error({
        message: 'PAYMENT HISTORY',
        description: 'Failed to get',
        top: 65
      });
      return dispatch({ type: 'GET_PYAMENT_HISTORY_FAILED' })
    }
  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'PAYMENT HISTORY',
      description: message || error.message || 'Failed to get',
      top: 65
    });
    dispatch({ type: 'GET_PYAMENT_HISTORY_FAILED' })
  })
}

export const updateChargedAmount = ({ id, amount }) => (dispatch) => {
  dispatch({ type: 'UPDATE_CHARGED_AMOUNT_REQUEST' })

  return axios({
    method: 'post',
    url: '/api/v2/distro_charges/update_charge_amount',
    params: {
      amount,
      id
    }
  }).then(({ data }) => {
    const { success, distro_history } = data || {};
    if (!success) {
      notification.error({
        message: "Edit Charged Amount",
        description: 'Something went wrong !!',
        top: 65
      });
      return dispatch({ type: 'UPDATE_CHARGED_AMOUNT_FAILED' })
    }
    else {
      notification.success({
        message: "Edit Charged Amount",
        description: 'Successfully Updated !!',
        top: 65
      });
      return dispatch({ type: 'UPDATE_CHARGED_AMOUNT_SUCCESS', payload: { distro_history } })
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: "Edit Charged Amount",
      description: message || error.message || 'Something went wrong !!',
      top: 65
    });

    return dispatch({ type: 'UPDATE_CHARGED_AMOUNT_FAILED' })
  });
}
