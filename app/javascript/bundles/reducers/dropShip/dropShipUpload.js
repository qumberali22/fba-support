
const initialState = {
  fetchingForUploading: false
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
    case 'UPDATE_USER_REQUEST':
    case 'UPDATE_TWO_STEP_STATUS_REQUEST': {
      return {
        ...state
      }
    }
    case 'UPDATE_USER_SUCCESS':
    case 'UPDATE_USER_FAILED':
    case 'UPDATE_TWO_STEP_STATUS_SUCCESS':
    case 'UPDATE_TWO_STEP_STATUS_FAILED': {
      return {
        ...state,
      }
    }
    default:
      return state;
  }
};

export const currentUser = (state = initialState, action) => {
  switch (action.type) {
    case 'UPDATE_USER': {
      return {
        ...state,
        ...action.payload
      };
    }
    default:
      return state;
  }
};
