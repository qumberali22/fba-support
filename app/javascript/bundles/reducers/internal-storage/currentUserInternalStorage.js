const initialState = {
  fetching: false,
  locationsItems: [],
  totalRecords: 0,
  filters: [],
  locations: [],
  sortOptions: {},
  updatedLocationItem: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

export const currentUserInternalStorage = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_CURRENT_USER_LOCATIONS_REQUEST':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_REQUEST':
    case 'ADD_LOCATION_ITEM_FOR_PO_END_USER_REQUEST':
    case 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_REQUEST': {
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
    case 'ADD_LOCATION_ITEM_FOR_PO_END_USER_FAILED':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_SUCCESS':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_FAILED':
    case 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_SUCCESS': {
      const { totalRecords, locations } = action.payload;
      return {
        ...state,
        locationsItems: locations,
        totalRecords,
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
    default:
      return state;
  }
};

export const currentUser = (state = initialState) => state;
