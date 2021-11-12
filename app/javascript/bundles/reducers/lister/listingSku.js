const initialState = {
  fetching: false,
  suppliersList: [],
  emailsList: []
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'GETTING_SUPPLIERS_SUCCESS':
    case 'GETTING_SUPPLIERS_FAILED': {
      return {
        ...state,
        ...action.payload
      }
    }
    case 'GET_EMAILS_LIST_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'GET_EMAILS_LIST_FAILED':
    case 'GET_EMAILS_LIST_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    default:
      return state;
  }
};

export default reducer;
