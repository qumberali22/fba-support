export const getHello = () => (dispatch, getState) => {
  const count = getState();
  console.log(count);
  return count;
};
export const setIncrement = () => (dispatch) => {
    console.log('setIncrement');
  dispatch({ type: 'SET_COUNT_INCREMENT', payload: { } });
};

export const setDecrement = () => (dispatch) => {
    console.log('setDecrement');
    dispatch({ type: 'SET_COUNT_DECREMENT', payload: { } });
};
