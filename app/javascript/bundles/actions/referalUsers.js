
export const getReferals = () => (dispatch, getState) => {
  console.log('this is the getState: ', getState());
  dispatch({ type: 'REFERAL_USERS_REQUEST' })
}