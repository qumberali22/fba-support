import axios from 'axios';

export const addBrands = (data) => (dispatch, getState) => {
  dispatch({ type: 'SUBMIT_RESTRICTED_BRANDS_REQUEST' })
  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/restricted_brands/save_restricted_brands `,
    data
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'SUBMIT_RESTRICTED_BRANDS_SUCCESS' })
    }
  }).catch((error) => {
    dispatch({ type: 'SUBMIT_RESTRICTED_BRANDS_FALSE' })
    return { error }
  })
}

export const getRestrictedBrands = (userId) => (dispatch, getState) => {
  const { pagination, search_term } = getState().restrictedBrands;
  const { per_page, page_num } = pagination || {};
  dispatch({ type: 'FETCHING_RESTRICTED_BRANDS_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.LISTER_BASE_URL}/api/restricted_brands/list_restricted_brands`,
    headers: {
      'Authorization': process.env.LISTER_AUTH_TOKEN
    },
    params: {
      per_page: per_page || 25,
      page: page_num || 1,
      search_term: search_term || ''
    }
  }).then(({ data }) => {
    if (data) {
      const { data: restrictedBrandsList, total } = data || {}

      return dispatch({ type: 'FETCHING_RESTRICTED_BRANDS_SUCCESS', payload: { restrictedBrandsList, total } })
    }
  }).catch((error) => {
    dispatch({ type: 'FETCHING_RESTRICTED_BRANDS_FALSE' })
    return { error }
  })
}

export const changePageSize = (per_page) => (dispatch) => {
  dispatch({ type: 'CHANGE_PER_PAGE', payload: { per_page } })
}
export const changePage = (page_num) => (dispatch) => {
  dispatch({ type: 'CHANGE_PAGE_NUM', payload: { page_num } })
}

export const keywordFilter = (value) => (dispatch) => {
  dispatch({ type: 'SET_FILTER_FOR_RESTRICTED_BRANDS', payload: { search_term: value } })
}
