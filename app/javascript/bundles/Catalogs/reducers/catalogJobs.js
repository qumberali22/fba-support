import { combineReducers } from 'redux';

const initialState = {
  fetching: false,
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  uploaded_file_id: -1,
  files: [],
  result: {},
  vendors: []
};

const catalogJobs = (state = initialState, action) => {
  switch (action.type) {
    case 'DOWNLOAD_FILE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'DOWNLOAD_FILE_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'DOWNLOAD_FILE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'RETRY_FILE_PROCESSING_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'RETRY_FILE_PROCESSING_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'RETRY_FILE_PROCESSING_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_UPLOADED_FILES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_UPLOADED_FILES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_UPLOADED_FILES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SAVE_FILENAME_AND_VENDORID_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'SAVE_FILENAME_AND_VENDORID_SUCCESS': {
      return {
        ...state,
        fetching: false,
        uploaded_file_id: -1
      };
    }
    case 'SAVE_FILENAME_AND_VENDORID_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_CATALOG_JOBS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'IMPORT_PRODUCTS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'IMPORT_PRODUCTS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload,
        result: {status: true, message: 'File imported successfully!!!'}
      };
    }
    case 'IMPORT_PRODUCTS_FAILED': {
      return {
        ...state,
        fetching: false,
        result: {status: false, message: 'upload custom logic failed'}
      };
    }
    case 'GET_VENDOR_NAMES_REQUEST_FOR_CATALOG_JOBS': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_VENDOR_NAMES_SUCCESS_FOR_CATALOG_JOBS': {
      return {
        ...state,
        fetching: false,
        vendors: [...action.payload]
      };
    }
    case 'GET_VENDOR_NAMES_FAILED_FOR_CATALOG_JOBS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_CATALOG_JOBS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_CATALOG_JOBS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_CATALOG_JOBS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_FILTERS_CATALOG_JOBS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_CATALOG_JOBS': {
      return {
        ...state,
        ...action.payload
      };
    }
    default:
      return state;
  }
};

export default catalogJobs;
