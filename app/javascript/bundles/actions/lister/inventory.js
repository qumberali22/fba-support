

export const something = () => (dispatch) => {
    console.log('this is going to happen')
    dispatch({ type: 'MAKE_FETCHING_TRUE' })
}