import axios from 'axios';
import { notification } from 'antd'

export const getDataForApproveMatches = () => (dispatch, getState) => {
  const { pagination, applied_status, search_term, source_type } = getState().approveMatches;
  const { per_page, page_num } = pagination || {}

  dispatch({ type: 'GETTING_APPROVE_MATCHES_REQUEST' });

  return axios({
    method: 'get',
    url: `${process.env.LISTER_BASE_URL}/api/potential_matches/list_all_matches`,
    params: {
      per_page: per_page || 25,
      page: page_num || 1,
      status: applied_status || 'PENDING',
      search_term: search_term || '',
      source_type
    }
  }).then(({ data }) => {
    const { data: approve_matches, total } = data || {};
    return dispatch({ type: 'GETTING_APPROVE_MATCHES_SUCCESS', payload: { approve_matches, total } })
  }).catch((error) => {

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};


    notification.error({
      message: 'Approve Matches',
      description: message || error.message || 'Failed to Get',
      top: 65
    });

    return dispatch({ type: 'GETTING_APPROVE_MATCHES_FAILED' })

  })
}

export const changeStatusMatches = ({ match_id, is_approved }) => (dispatch, getState) => {
  dispatch({ type: 'CHANGE_STATUS_FOR_MATCHES_REQUEST' })

  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/potential_matches/matches_approval`,
    data: {
      match_id,
      status: is_approved
    }
  }).then(({ data }) => {

    return dispatch({ type: 'CHANGE_STATUS_FOR_MATCHES_SUCCESS' })
  }).catch((error) => {

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'CHANGE STATUS',
      description: message || error.message || 'Failed to Change Status',
      top: 65
    })

    dispatch({ type: 'CHANGE_STATUS_FOR_MATCHES_FAILED' })
  })
}

export const setPageNum = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_PAGE_NUMBER_FOR_APPROVE_MATCHES', payload: { page_num } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_PAGE_SIZE_FOR_APPROVE_MATCHES', payload: { per_page } })
}

export const setStatus = (status) => (dispatch) => {
  dispatch({ type: 'SET_STATUS', payload: { applied_status: status } })
}

export const setKeywordFilter = (keyword) => (dispatch) => {
  dispatch({ type: 'SET_KEYWORD_FILTER', payload: { search_term: keyword } })
}

export const getApprovedMatchesCount = () => (dispatch) => {
  dispatch({ type: 'GET_APPROVED_MATCHES_COUNT_REQUEST' });

  return axios({
    method: 'GET',
    url: `${process.env.LISTER_BASE_URL}/api/get_approved_statistics`
  }).then(({ data: d }) => {
    const { success, data: { id__count } = {} } = d || {};
    if (success) {
      dispatch({ type: 'GET_APPROVED_MATCHES_COUNT_SUCCESS', payload: { approved_matches_count: id__count } });
    }
    else {
      dispatch({ type: 'GET_APPROVED_MATCHES_COUNT_FAILED' });
    }
  }).catch((error) => {
    dispatch({ type: 'GET_APPROVED_MATCHES_COUNT_FAILED' });
  });
}

export const getSuppliers = () => (dispatch) => {

  return axios({
    method: 'GET',
    url: `${process.env.LISTER_BASE_URL}/api/supplier_platforms`,
    params: {
      is_approve_matches: true
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GETTING_SUPPLIERS_FOR_APPROVE_MATCHES_SUCCESS', payload: { suppliers: data } })
  }).catch((error) => {

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'Getting Suppliers',
      description: message || error.message || 'Failed to Get',
      top: 65
    })

    return dispatch({ type: 'GETTING_SUPPLIERS_FOR_APPROVE_MATCHES_FAILED' })

  })
}
export const setSupplierFilter = (source_type) => (dispatch) => {
  dispatch({ type: 'SET_SUPPLIER', payload: { source_type } })
}