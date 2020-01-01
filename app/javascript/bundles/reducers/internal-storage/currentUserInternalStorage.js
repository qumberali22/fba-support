const initialState = {
  fetching: false,
  locationsItems: [],
  totalRecords: 0,
  filters: [],
  locations: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

export const currentUserInternalStorage = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_CURRENT_USER_LOCATIONS_REQUEST':
    case 'SAVE_RELISTING_MASTERS_INTERNAL_STORAGE_REQUEST':
    case 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_CURRENT_USER_LOCATIONS_FAILED':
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
