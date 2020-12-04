const initialState = {
  fetching: false,
  locationsItems: [],
  totalRecords: 0,
  filters: [],
  locations: [],
  sortOptions: {},
  updatedLocationItem: {},
  warehouses: [],
  vendors: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  addToWorkOrder: {
    fetching: false,
    locationItem: {}
  }
};

export const currentUserInternalStorage = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_WAREHOUSES_FOR_MASTER_STORAGE_REQUEST':
    case 'GET_CURRENT_USER_LOCATIONS_REQUEST':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_REQUEST':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_REQUEST':
    case 'ADD_LOCATION_ITEM_FOR_PO_END_USER_REQUEST':
    case 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_REQUEST':
    case 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_REQUEST':
    case 'GET_INTERNAL_EXPORT_PRODUCTS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'ADD_LOCATION_ITEM_FOR_PO_END_USER_SUCCESS': {
      return {
        ...state,
        fetching: false,
        updatedLocationItem: action.payload
      };
    }
    case 'GET_CURRENT_USER_LOCATIONS_FAILED':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_FAILED':
    case 'ADD_LOCATION_ITEM_FOR_PO_END_USER_FAILED':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_SUCCESS':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_FAILED':
    case 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_FAILED':
    case 'GET_INTERNAL_EXPORT_PRODUCTS_SUCCESS':
    case 'GET_INTERNAL_EXPORT_PRODUCTS_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_SUCCESS': {
      console.log('this payload is comming : ', action.payload)
      const { totalRecords, locations, vendors } = action.payload;
      return {
        ...state,
        locationsItems: locations,
        totalRecords,
        vendors,
        fetching: false
      };
    }
    case 'CLEAR_UPDATED_LOCATION_ITEM_FOR_END_USER': {
      return {
        ...state,
        updatedLocationItem: {}
      };
    }
    case 'SET_FILTERS_CURRENT_USER_LOCATIONS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_PAGINATION_LOCATIONS_FOR_CURRENT': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'GET_CURRENT_USER_LOCATIONS_SUCCESS': {
      return {
        ...state,
        locations: action.payload,
        fetching: false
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
    case 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_FAILED':
    case 'SEARCH_RELIST_ASIN_INTERNAL_LOCAITON_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetching: false
      };
    }
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        updatedLocationItem: action.payload
      };
    }
    case 'GET_WAREHOUSES_FOR_USER_STORAGE_FAILED':
    case 'GET_WAREHOUSES_FOR_USER_STORAGE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    default:
      return state;
  }
};

export const currentUser = (state = initialState) => state;
