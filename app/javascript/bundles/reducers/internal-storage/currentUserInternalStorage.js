const initialState = {
  fetching: false,
  locationsItems: [],
  totalRecords: 0,
  filters: [],
  users: [],
  updatedLocationItem: {},
  locations: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const currentUserInternalStorage = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_SUCCESS': {
      console.log('action payload is ', action.payload);
      const { totalRecords, locations } = action.payload;
      return {
        ...state,
        locationsItems: locations,
        totalRecords,
        fetching: false
      };
    }
    case 'GET_STORAGE_LOCATIONS_FOR_CURRENT_USER_FAILED': {
      return {
        ...state,
        fetching: false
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
    default:
      return state;
  }
};

export default currentUserInternalStorage;
