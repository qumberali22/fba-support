const initialState = {
  fetching: false,
  fetchingUser: false,
  fetchingLocation: false,
  locationsItems: [],
  userLocations: [],
  totalRecords: 0,
  filters: [],
  users: [],
  vendors: [],
  relist_sku: '',
  updatedLocationItem: {},
  locations: [],
  sortOptions: {},
  fetchingNewLocation: false,
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  addToWorkOrder: {
    fetching: false,
    locationItem: {}
  },
  usersForInternalStorage: []
};

const masterInternalStorage = (state = initialState, action) => {
  switch (action.type) {

    case 'GET_USERS_FOR_INTERNAL_STORAGE_REQUEST': {
      return {
        ...state
      }
    }

    case 'GET_USERS_FOR_INTERNAL_STORAGE_SUCCESS':
    case 'GET_USERS_FOR_INTERNAL_STORAGE_FAILED': {
      return {
        ...state,
        ...action.payload
      }
    }

    case 'GET_ALL_USERS_FOR_FILTER_LOCATIONS_REQUEST':
    case 'GET_STORAGE_LOCATIONS_FOR_MASTER_USER_REQUEST':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_REQUEST':
    case 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_REQUEST':
    case 'RE-VERIFY_GATED_REQUEST': {
      return {
        ...state,
        fetchingUser: true
      };
    }
    case 'GET_ALL_USERS_LOCATIONS_REQUEST': {
      return {
        ...state,
        fetchingLocation: true
      };
    }
    case 'UPDATE_LOCATION_ITEM_REQUEST':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_REQUEST':
    case 'ADD_LOCATION_ITEM_FOR_PO_MASTER_USER_REQUEST':
    case 'GET_ALL_LOCATIONS_FOR_USER_REQUEST':
    case 'REMOVE_STORED_ITEM_REQUEST':
    case 'SAVE_ITEM_FOR_STORAGE_REQUEST':
    case 'GET_STORAGE_LOCATIONS_FOR_MASTER_REQUEST':
    case 'GET_INTERNAL_EXPORT_PRODUCTS_REQUEST_FOR_MASTER':
    case 'GET_STORAGE_LOCATIONS_FOR_MASTER_USER_FAILED':
    case 'GET_ALL_VENDORS_FOR_ADDING_ITEM_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_STORAGE_LOCATIONS_FOR_MASTER_SUCCESS':
    case 'GET_STORAGE_LOCATIONS_FOR_MASTER_USER_SUCCESS': {
      const { totalRecords, locations, vendors } = action.payload;
      return {
        ...state,
        locationsItems: locations,
        totalRecords,
        vendors,
        fetching: false
      };
    }
    case 'SAVE_ITEM_FOR_STORAGE_SUCCESS':
    case 'GET_INTERNAL_EXPORT_PRODUCTS_FOR_MASTER_SUCCESS':
    case 'GET_INTERNAL_EXPORT_PRODUCTS_FOR_MASTER_FAILED':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_FAILED':
    case 'GET_ALL_VENDORS_FOR_ADDING_ITEM_FAILED':
    case 'RE-VERIFY_GATED_FAILED':
    case 'RE-VERIFY_GATED_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_ALL_USERS_FOR_FILTER_LOCATIONS_SUCCESS':
    case 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_FAILED':
    case 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetchingUser: false
      };
    }
    case 'GET_ALL_VENDORS_FOR_ADDING_ITEM_SUCCESS': {
      return {
        ...state,
        vendors: action.payload,
        fetching: false
      };
    }
    case 'GET_ALL_LOCATIONS_FOR_USER_SUCCESS': {
      return {
        ...state,
        userLocations: action.payload,
        fetching: false
      };
    }
    case 'GET_ALL_USERS_LOCATIONS_SUCCESS': {
      return {
        ...state,
        locations: action.payload,
        fetchingLocation: false
      };
    }
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_SUCCESS':
    case 'UPDATE_LOCATION_ITEM_SUCCESS': {
      return {
        ...state,
        fetching: false,
        updatedLocationItem: action.payload
      };
    }
    case 'CLEAR_UPDATED_LOCATION_ITEM': {
      return {
        ...state,
        updatedLocationItem: {}
      };
    }
    case 'ADD_LOCATION_ITEM_FOR_PO_MASTER_USER_SUCCESS': {
      return {
        ...state,
        fetching: false,
        updatedLocationItem: action.payload
      };
    }
    case 'GET_ALL_USERS_FOR_FILTER_LOCATIONS_FAILED': {
      return {
        ...state,
        fetchingUser: false
      }
    }
    case 'GET_ALL_USERS_LOCATIONS_FAILED': {
      return {
        ...state,
        fetchingLocation: false
      }
    }
    case 'GET_ALL_LOCATIONS_FOR_USER_FAILED':
    case 'UPDATE_LOCATION_ITEM_FAILED':
    case 'ADD_LOCATION_ITEM_FOR_PO_MASTER_USER_FAILED':
    case 'REMOVE_STORED_ITEM_SUCCESS':
    case 'REMOVE_STORED_ITEM_FAILED':
    case 'GET_STORAGE_LOCATIONS_FOR_MASTERS_FAILED':
    case 'SAVE_ITEM_FOR_STORAGE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_FILTERS_MASTER_LOCATIONS':
    case 'SET_FILTERS_MASTER_VENDORS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_CUSTOMER_INVOICES':
    case 'ADD_TO_WORK_ORDER_FOR_LOCATIONS_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_PAGINATION_LOCATIONS_FOR_MASTER': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'SAVE_NEW_INTERNAL_LOCATION_FOR_MASTER_STORAGE_REQUEST': {
      return {
        ...state,
        fetchingNewLocation: true,
      }
    }
    case 'SAVE_NEW_INTERNAL_LOCATION_FOR_MASTER_STORAGE_FAILED':
    case 'SAVE_NEW_INTERNAL_LOCATION_FOR_MASTER_STORAGE_SUCCESS': {
      return {
        ...state,
        fetchingNewLocation: false,
      }
    }
    case 'ADD_TO_WORK_ORDER_FOR_LOCATIONS_REQUEST': {
      return {
        ...state,
        addToWorkOrder: {
          ...state.addToWorkOrder,
          fetching: true
        }
      }
    }
    case 'ADD_TO_WORK_ORDER_FOR_LOCATIONS_FAILED': {
      return {
        ...state,
        addToWorkOrder: {
          ...state.addToWorkOrder,
          fetching: false
        }
      }
    }
    default:
      return state;
  }
};

export default masterInternalStorage;
