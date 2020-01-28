
const initialState = {
  fetching: false,
  sortOptions: {}
};

export const uploadPurchaseOrder = (state = initialState, action) => {
  switch (action.type) {
    case 'UPLOAD_PO_FILE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'UPLOAD_PO_FILE_SUCCESS':
    case 'UPLOAD_PO_FILE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};
export const currentUser = (state = initialState) => state;
