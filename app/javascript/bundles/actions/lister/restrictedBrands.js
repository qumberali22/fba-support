import axios from 'axios';

export const addBrands = (data) => (dispatch, getState) => {
  dispatch({ type: 'SUBMIT_RESTRICTED_BRANDS_REQUEST' })
  return axios({
    method: 'POST',
    url: `/api/restricted_brands/save_restricted_brands `,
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

export const changePageSize = (per_page) => (dispatch) => {
  dispatch({ type: 'CHANGE_PER_PAGE', payload: { per_page } })
}
export const changePage = (page_num) => (dispatch) => {
  dispatch({ type: 'CHANGE_PAGE_NUM', payload: { page_num } })
}

export const keywordFilter = (value) => (dispatch) => {
  dispatch({ type: 'SET_FILTER', payload: { search_term: value } })
}
