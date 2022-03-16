import { combineReducers } from "redux";

const initialState = {
  fetching: false,
  fetchingPOS: false,
  fetchingStats: false,
  fetchingForArrivedData: false,
  fetchingInternalStorageLocations: false,
  fetchingForHistories: false,
  location_items: [],
  pagination: {
    page: 1,
    perPage: 25,
  },
  addresses: [],
  pending_pos: [],
  pending_po_indices: [],
  pending_po_index_arriveds: [],
  users: [],
  allusers: [],
  objectsArr: [],
  filters: [],
  locations: [],
  obj: {
    sellable: '',
    unsellable: ''
  },
  total: 0,
  totalArrivedRecords: 0,
  disableAddToInternalStorage: true,
  units_record: [],
  total_units_records: 0,
  companies: []
};

const incommingPOs = (state = initialState, action) => {
  switch (action.type) {

    case 'GET_SAVED_HISTORIES_REQUEST': {
      return {
        ...state,
        fetchingForHistories: true
      }
    }
    case 'GET_SAVED_HISTORIES_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetchingForHistories: false
      }
    }
    case 'GET_SAVED_HISTORIES_FAILED': {
      return {
        ...state,
        fetchingForHistories: false
      }
    }
    case 'STATE_PERSIST': {
      return {
        ...state,
        ...action.payload,
        disableAddToInternalStorage: true
      }
    }
    case 'RESET_PERSISTED_STATE': {
      return {
        ...state,
        objectsArr: []
      }
    }
    case 'STATE_PERSIST_ENABLE_BUTTON': {
      return {
        ...state,
        ...action.payload,
        disableAddToInternalStorage: false
      }
    } 
    case 'FETCHING_INCOMING_POS': {
      return {
        ...state,
        fetchingPOS: true
      };
    }
    case 'INCOMMING_POS_GET_COMPANIES_REQUEST':
    case "MARKED_AS_RECEIVED_SUCCEED":
    case "MARKED_AS_RECEIVED_FAILED":
    case "HIDE_INCOMMING_PO_REQUEST":
    case "GET_USERS_REQUEST":
    case "INCOMMING_POS_GET_ALL_USERS_REQUEST": {
      return {
        ...state,
        fetching: true,
      };
    }
    case 'INCOMMING_POS_GET_COMPANIES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'INCOMMING_POS_GET_COMPANIES_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'GET_RECEIVING_STATS_REQUEST':
    case 'GET_UNITS_RECORD_REQUEST': {
      return {
        ...state,
        fetchingStats: true
      }
    }
    case 'GET_RECEIVING_STATS_SUCCESS':
    case 'GET_RECEIVING_STATS_FAILED':
    case 'GET_UNITS_RECORD_SUCCESS':
    case 'GET_UNITS_RECORD_FAILED': {
      return {
        ...state,
        fetchingStats: false,
        ...action.payload
      }
    }
    case "GOT_ADDRESSES": {
      const { addresses, pending_po_indices, total } = action.payload.data;
      return {
        ...state,
        addresses,
        pending_po_indices,
        fetchingPOS: false,
        total
      };
    }
    case "SET_PAGE_NUMBER_FOR_INCOMMING_POS":
    case "SET_PAGE_SIZE_FOR_INCOMMING_POS": {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload,
        },
        fetching: false,
      };
    }
    case 'CLEAR_FILTERS_FOR_INCOMMING_POS': {
      return {
        ...state,
        filters: []
      };
    }
    case "SET_WAREHOUSE_ADMIN":
    case "SET_KEYWORD_FILTER_FOR_INCOMMING_POS":
    case "SET_FILTER_FOR_INCOMMING_POS":
    case "GET_USERS_SUCCESS":
    case "GET_USERS_FAILED":
    case 'GET_ALL_USERS_FAILED':
    case 'INCOMMING_POS_GET_ALL_USERS_SUCCESS': {
      return {
        ...state,
        ...action.payload,
      };
    }
    case 'GET_PENDING_POS_ID_REQUEST': {
      return {
        ...state,
        fetchingInternalStorageLocations: true
      }
    }
    case 'GET_LOCATIONS_FOR_INTERNAL_STORAGE_GRID_SUCCESS':
    case 'GET_LOCATIONS_FOR_INTERNAL_STORAGE_GRID_FAILED': {
      return {
        ...state,
        ...action.payload,
      }
    }
    case 'UPDATE_SINGLE_PO': {
      return {
        ...state,
        fetchingInternalStorageLocations: false
      }
    }
    case 'GET_PENDING_POS_ID_SUCCESS':
    case 'GET_PENDING_POS_ID_FAILED': {
      return {
        ...state,
        fetchingInternalStorageLocations: false,
        ...action.payload,
      }
    }
    case 'GET_ARRIVED_DATA_REQUEST':
    case 'UPDATE_TRACKING_NUMBER_REQUEST': {
      return {
        ...state,
        fetchingForArrivedData: true
      }
    }
    case 'GET_ARRIVED_DATA_SUCCESS': {
      const { payload } = action;
      const { pending_po_index_arriveds, total_records } = payload || {};
      return {
        ...state,
        pending_po_index_arriveds,
        totalArrivedRecords: total_records,
        fetchingForArrivedData: false
      }
    }
    case 'GET_ARRIVED_DATA_FAILED':
    case 'UPDATE_TRACKING_NUMBER_SUCCESS':
    case 'UPDATE_TRACKING_NUMBER_FAILED': {
      return {
        ...state,
        fetchingForArrivedData: false
      }
    }
    default: {
      return {
        ...state,
      };
    }
  }
};

const incommingPOsReducer = combineReducers({
  incommingPOs,
});

export default incommingPOsReducer;
