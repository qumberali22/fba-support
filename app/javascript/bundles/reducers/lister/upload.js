const initialState = {
  fetching: false
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'SUBMIT_WALMART_FILE_FOR_JSON_FAILED':
    case 'SUBMIT_WALMART_FILE_FOR_JSON_SUCCESS':
    case 'SUBMIT_WALMART_FILE_FOR_JSON_REQUEST': {
      return {
        ...state,
        ...action.payload
      }
    }
    default:
      return state;
  }
};

export default reducer;
