const initialState = {
  fetching: false,
  locationsItems: [],
  totalRecords: 0,
  filters: [],
  users: [],
  relist_sku: '',
  updatedLocationItem: {},
  locations: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  addToWorkOrder: {
    fetching: false,
    locationItem: {}
  }
};

const masterInternalStorage = (state = initialState, action) => {
  switch (action.type) {
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_REQUEST':
    case 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_REQUEST':
    case 'ADD_LOCATION_ITEM_FOR_PO_MASTER_USER_REQUEST':
    case 'GET_ALL_USERS_FOR_FILTER_LOCATIONS_REQUEST':
    case 'UPDATE_LOCATION_ITEM_REQUEST':
    case 'GET_ALL_USERS_LOCATIONS_REQUEST':
    case 'REMOVE_STORED_ITEM_REQUEST':
    case 'GET_STORAGE_LOCATIONS_FOR_MASTER_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_FAILED':
    case 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetching: false
      };
    }
    case 'GET_STORAGE_LOCATIONS_FOR_MASTER_SUCCESS': {
      const { totalRecords, locations } = action.payload;
      return {
        ...state,
        locationsItems: locations,
        totalRecords,
        fetching: false
      };
    }
    case 'GET_ALL_USERS_FOR_FILTER_LOCATIONS_SUCCESS': {
      return {
        ...state,
        users: action.payload,
        fetching: false
      };
    }
    case 'GET_ALL_USERS_LOCATIONS_SUCCESS': {
      return {
        ...state,
        locations: action.payload,
        fetching: false
      };
    }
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
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        updatedLocationItem: action.payload
      };
    }
    case 'ADD_LOCATION_ITEM_FOR_PO_MASTER_USER_SUCCESS': {
      return {
        ...state,
        fetching: false,
        updatedLocationItem: action.payload
      };
    }
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_FAILED':
    case 'ADD_LOCATION_ITEM_FOR_PO_MASTER_USER_FAILED':
    case 'GET_ALL_USERS_FOR_FILTER_LOCATIONS_FAILED':
    case 'UPDATE_LOCATION_ITEM_FAILED':
    case 'GET_ALL_USERS_LOCATIONS_FAILED':
    case 'REMOVE_STORED_ITEM_SUCCESS':
    case 'REMOVE_STORED_ITEM_FAILED':
    case 'GET_STORAGE_LOCATIONS_FOR_MASTERS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_FILTERS_MASTER_LOCATIONS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_CUSTOMER_INVOICES': {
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
    case 'ADD_TO_WORK_ORDER_FOR_LOCATIONS_REQUEST': {
      return {
        ...state,
        addToWorkOrder: {
          ...state.addToWorkOrder,
          fetching: true
        }
      };
    }
    case 'ADD_TO_WORK_ORDER_FOR_LOCATIONS_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'ADD_TO_WORK_ORDER_FOR_LOCATIONS_FAILED': {
      return {
        ...state,
        addToWorkOrder: {
          ...state.addToWorkOrder,
          fetching: false
        }
      };
    }
    default:
      return state;
  }
};

export default masterInternalStorage;
