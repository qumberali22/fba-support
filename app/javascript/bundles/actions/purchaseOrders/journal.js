
import { findIndex } from 'lodash';

export const getJournals = () => (dispatch, getState) => {
  const journal = getState().journal;
  dispatch({ type: 'FETCH_JOURNAL_REQUEST' });

  console.log('this is going to happen and this is the state: ', journal);
}



export const searchByKeyword = (keyword) => (dispatch, getState) => {
  const { filters } = getState().combinedOrders;
  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: 'like',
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