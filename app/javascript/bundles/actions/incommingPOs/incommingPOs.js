import axios from "axios";
import { notification } from "antd";
import { findIndex } from "lodash";

export const getAddresses = () => (dispatch, getState) => {
  const { filters } = getState().incommingPOs;
  const { page, perPage } = getState().incommingPOs.pagination;
  dispatch({ type: "FETCHING_INCOMING_POS" });
  axios({
    method: "GET",
    url: "/api/v2/pending_po_indices/incomplete",
    params: {
      page: (page || 1),
      per_page: (perPage || 10),
      filters_hash: {
        filters: (filters || []),
      },
    },
  }).then(({ data }) => {
    dispatch({ type: "GOT_ADDRESSES", payload: { data } });
  }).catch((error) => {
    notification.error({
      message: "GET REQUEST",
      description: error.message,
      top: 65,
    });
  });
};

export const hideRowPermanently = ({ pending_po_indices_id }) => (dispatch) => {
  dispatch({ type: 'HIDE_INCOMMING_PO_REQUEST' });
  return axios({
    method: 'PATCH',
    url: `/api/v2/pending_po_indices/${pending_po_indices_id}/mark_as_hide`
  }).then(({ data }) => {

    const { status, message } = data || {};
    if (status == 200) {
      notification.success({
        message: 'HIDE PO',
        description: message || 'PO hidden successfully',
        top: 65
      })
      return dispatch({ type: 'HIDE_INCOMMING_PO_SUCCESS', payload: { status } })
    } else {
      notification.error({
        message: 'HIDE PO',
        description: message || 'Unable to hide PO.',
        top: 65
      });
      return dispatch({ type: 'HIDE_INCOMMING_PO_FAILED' })
    }

  }).catch((error) => {
    notification.error({
      message: 'HIDE PO',
      description: error.message || 'Unable to hide PO.',
      top: 65
    });
    dispatch({ type: 'HIDE_INCOMMING_PO_FAILED' })
  })
}

export const getReceivingStats = () => (dispatch, getState) => {
  dispatch({ type: 'GET_RECEIVING_STATS_REQUEST' })
  return axios({
    method: 'GET',
    url: '/api/v2/pending_po_indices/po_data_stats',
  }).then(({ data }) => {
    const { status, stats, message } = data || {};
    if (status == 200) {
      return dispatch({ type: 'GET_RECEIVING_STATS_SUCCESS', payload: { stats } })
    } else {
      notification.error({
        message: 'GET RECEIVING STATS',
        description: message || 'GET RECEIVING STATS FAILED',
        top: 65
      });
      return dispatch({ type: 'GET_RECEIVING_STATS_FAILED' })

    }
  }).catch((error) => {
    notification.error({
      message: 'GET RECEIVING STATS',
      description: error.message || 'GET RECEIVING STATS FAILED',
      top: 65
    });
    return dispatch({ type: 'GET_RECEIVING_STATS_FAILED' })
  })
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  const page = pageNumber;
  dispatch({ type: "SET_PAGE_NUMBER", payload: { page } });
};

export const setPageSize = (perPage) => (dispatch) => {
  dispatch({ type: "SET_PAGE_SIZE", payload: { perPage } });
};

export const setFilter = (field, keyword) => (dispatch, getState) => {
  const { filters } = getState().incommingPOs;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex !== -1) {
    if (!keyword) {
      filters.splice(filterIndex, 1)
    } else {
      filters[filterIndex].value = keyword;
    }
  } else if (keyword) {
    filters.push({ field, value: keyword });
  }
  dispatch({ type: 'SET_FILTER' })
}

export const addPOSIndecies = (poId) => (dispatch) => {
  axios({
    method: "PATCH",
    url: "/api/v2/pending_po_indices/received",
    params: {
      pending_po_indices_ids: JSON.stringify([poId]),
    },
  }).then(({ data }) => {
    const { message } = data;
    notification.success({
      message: "Receive Request",
      description: message,
      top: 65,
    });
    dispatch({ type: "MARKED_AS_RECEIVED_SUCCEED" });
  }).catch((error) => {
    notification.error({
      message: "PATCH REQUEST",
      description: error.message,
      top: 65,
    });
    dispatch({ type: "MARKED_AS_RECEIVED_FAILED" });
  });
};
