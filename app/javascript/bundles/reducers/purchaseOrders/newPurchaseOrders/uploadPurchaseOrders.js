
const initialState = {
  fetching: false,
  addresses: [],
  sortOptions: {}
};

const uploadPurchaseOrder = (state = initialState, action) => {
  switch (action.type) {
    case 'SAVE_COMPANY_ADDRESSES_REQUEST':
    case 'GET_COMPANY_ADDRESSES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_COMPANY_ADDRESSES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        addresses: [...action.payload]
      };
    }
    case 'SAVE_COMPANY_ADDRESSES_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SAVE_COMPANY_ADDRESSES_FAILED':
    case 'GET_COMPANY_ADDRESSES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

export default uploadPurchaseOrder;
