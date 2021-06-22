import axios from 'axios';
import { notification } from 'antd';
import { findIndex } from "lodash";
export const getOrders = () => (dispatch, getState) => {
  const { currentUser: { authToken }, orders: { pagination, filters } } = getState();
  dispatch({ type: 'FETCHING_ORDERS_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/all/?pagenum=${pagination.page_num}&perpage=${pagination.per_page}`,
    params: { filters: filters.length > 0 ? JSON.stringify(filters): '' },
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
    dispatch({ type: 'FETCHING_ORDERS_FALSE' });
    return { error };
  })
}
export const setPageNum = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PAGE_NO', payload: { page_num } })
}

export const setSearchText = (searchText) => (dispatch, getState) => {
  const { filters } = getState().orders;
  const filterIndex = findIndex(filters, { field: "searchText" });
  if (filterIndex === -1) {
    if (searchText) {
      filters.push({
        field: "searchText",
        operator: "contains",
        value: searchText,
      });
    }
  } else if (searchText) {
    filters[filterIndex].value = searchText;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_SEARCH_TEXT', payload: { filters } })
}

export const setAoStatus = ( aoStatus ) => (dispatch, getState) => {
  const { filters } = getState().orders;
  const filterIndex = findIndex(filters, { field: "aoStatus" });
  if (filterIndex === -1) {
    if (aoStatus) {
      filters.push({
        field: "aoStatus",
        operator: "equal",
        value: aoStatus,
      });
    }
  } else if (aoStatus) {
    filters[filterIndex].value = aoStatus;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_AO_STATUS', payload: { filters } })
}


export const resetFilters = () => (dispatch) => {
  dispatch({ type: 'RESET_FILTERS', payload: { filters: [] } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PER_PAGE', payload: { per_page } })
}
