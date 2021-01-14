
const initialState = {
  fetchingForUploading: false,
  updatingWalMartStatus: false
};

export const dropShipUpload = (state = initialState, action) => {
  switch (action.type) {
    case 'SAVE_FILENAME_FOR_UPLOAD_DROP_SHIP_FILE_REQUEST': {
      return {
        ...state,
        fetchingForUploading: true
      };
    }
    case 'UPLOAD_DROP_SHIP_FILE_REQUEST': {
      return {
        ...state,
        fetchingForUploading: true
      };
    }
    case 'UPLOAD_DROP_SHIP_FILE_SUCCESS':
    case 'UPLOAD_DROP_SHIP_FILE_FAILED': {
      return {
        ...state,
        fetchingForUploading: false
      };
    }
    case 'SAVE_FILENAME_FOR_UPLOAD_DROP_SHIP_FILE_FAILED':
    case 'SAVE_FILENAME_FOR_UPLOAD_DROP_SHIP_FILE_SUCCESS': {
      return {
        ...state,
        fetchingForUploading: false
      };
    }
    case 'UPDATE_USER_ACCOUNT_FOR_WALMART_PLUS_REQUEST': {
      return {
        ...state,
        updatingWalMartStatus: true
      }
    }
    case 'UPDATE_USER_ACCOUNT_FOR_WALMART_PLUS_SUCCESS':
    case 'UPDATE_USER_ACCOUNT_FOR_WALMART_PLUS_FAILED': {
      return {
        ...state,
        updatingWalMartStatus: false,
        ...action.payload
      }
    }
    default:
      return state;
  }
};

export const currentUser = (state = initialState) => state;
