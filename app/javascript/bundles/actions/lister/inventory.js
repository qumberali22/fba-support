

export const something = () => (dispatch) => {
  dispatch({ type: 'MAKE_FETCHING_TRUE' })
}

export const setPageNumber = (page_num) => (dispatch) => {
  console.log('this is the page number: ', page_num)
  dispatch({ type: 'SET_PAGE_NUMBER', payload: { page_num } })
}

export const setPerPage = (per_page) => (dispatch) => {
  console.log('this is the per_page size: ', per_page);
  dispatch({ type: 'SET_PAGE_SIZE', payload: { per_page } })
}