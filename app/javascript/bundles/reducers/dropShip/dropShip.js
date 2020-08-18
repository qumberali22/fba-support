
const initialState = {
  fetching: false,
  fetchingForUploading: false,
  sortOptions: {},
  vendors: []
};

export const dropShip = (state = initialState, action) => {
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
    default:
      return state;
  }
};

export const currentUser = (state = initialState) => state;
