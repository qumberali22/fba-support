

export const getJournals = () => (dispatch, getState) => {
  const journal = getState().journal;
  dispatch({ type: 'FETCH_JOURNAL_REQUEST' });

  console.log('this is going to happen and this is the state: ', journal);
}