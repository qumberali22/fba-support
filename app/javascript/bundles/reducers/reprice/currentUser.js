const initialState = {
  is_repricer_enabled: false,
  is_repricer_live: false
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'CHANGE_CURRENT_USER_VALUE': {
      return {
        ...state,
        ...action.payload,
      }
    }
    default:
      return state;
  }
};

export default reducer;
