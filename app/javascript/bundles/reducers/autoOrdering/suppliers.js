const initialState = {
  supplier: null,
  setting: null
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'FETCHING_SUPPLIER_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'FETCHING_SUPPLIER_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_SUPPLIER_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'FETCHING_SUPPLIERS_SETTING_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'FETCHING_SUPPLIERS_SETTING_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_SUPPLIERS_SETTING_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }

    default:
      return state;
  }
};

export default reducer;
