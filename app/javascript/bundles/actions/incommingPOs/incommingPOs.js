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
      message: "Get Request",
      description: error.message,
      top: 65,
    });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  const page = pageNumber;
  dispatch({ type: "SET_PAGE_NUMBER", payload: { page } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: "SET_PAGE_SIZE", payload: { pageSize } });
};

export const setRoleFilter = (warehouseId) => (dispatch, getState) => {
  const { filters } = getState().incommingPOs;
  const filterIndex = findIndex(filters, { field: "address" });
  if (filterIndex !== -1) {
    if (!warehouseId) {
      filters.splice(filterIndex, 1);
    } else {
      filters[filterIndex].value = warehouseId;
    }
  } else if (warehouseId) {
    filters.push({ field: "address", value: warehouseId });
  }
  dispatch({ type: "SET_WAREHOUSE_ADMIN", payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().incommingPOs;
  const filterIndex = findIndex(filters, { field: "keyword" });
  if (filterIndex !== -1) {
    if (!keyword) {
      filters.splice(filterIndex, 1);
    } else {
      filters[filterIndex].value = keyword;
    }
  } else if (keyword) {
    filters.push({ field: "keyword", value: keyword });
  }
  dispatch({ type: "SET_KEYWORD_FILTER", payload: { filters } });
};

export const setFilter = (field, keyword) => (dispatch, getState) => {
  const {filters} = getState().incommingPOs;
  const filterIndex = findIndex(filters, {field});
  if(filterIndex !== -1){
    if(!keyword){
      filters.splice(filterIndex , 1)
    }else{
      filters[filterIndex].value = keyword;
    }
  }else if(keyword){
    filters.push({field, value: keyword});
  }
  dispatch({type: 'SET_FILTER'})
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
      message: "PATCH Request",
      description: error.message,
      top: 65,
    });
    dispatch({ type: "MARKED_AS_RECEIVED_FAILED" });
  });
};
