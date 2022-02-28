const initialState = {
  fetchingDimensions: false,
  fetching: false,
  fetchingCompanies: false,
  receiving: [],
  total: 0,
  filters: [],
  sortOptions: {},
  newReceived: '',
  isReceivedForShipment: false,
  newWorkOrder: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  users: [],
  companies: [],
  updatePackcount: {
    fetching: false,
    newPackcountReceived: {}
  },
  internalStorage: {
    fetchingVendors: false,
    fetchingLocations: false,
    vendors: [],
    locations: [],
    fetchingNewLocation: false,
    fetchingNewStorage: false
  },
  usersForInternalStorage: []
};

const inboundFlow = (state = initialState, action) => {
  switch (action.type) {
    case 'ADDING_DIMESIONS_REQUEST': {
      return {
        ...state,
        fetchingDimensions: true
      }
    }
    case 'ADDING_DIMENSIONS_SUCCESSFUL':
    case 'ADDING_DIMENSIONS_FAILED': {
      return {
        ...state,
        fetchingDimensions: false
      }
    }

    case 'GET_USERS_FOR_RECEIVING_REQUEST': 
    case 'INBOUND_FLOW_GET_USERS_FOR_INTERNAL_STORAGE_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_USERS_FOR_RECEIVING_SUCCESS': 
    case 'INBOUND_FLOW_GET_USERS_FOR_INTERNAL_STORAGE_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_USERS_FOR_RECEIVING_FAILED': 
    case 'INBOUND_FLOW_GET_USERS_FOR_INTERNAL_STORAGE_FAILED': {
      return {
        ...state
      };
    }
    case 'SET_FILTERS_RECEIVING': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_RECEIVING': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'CHECK_SKU_RECEIVING_REQUEST':
    case 'MARK_AS_INCOMPLETE_REQUEST':
    case 'GET_RECEIVING_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CHECK_SKU_RECEIVING_SUCCESS':
    case 'MARK_AS_INCOMPLETE_SUCCESS':
    case 'GET_RECEIVING_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'CHECK_SKU_RECEIVING_FAILED':
    case 'MARK_AS_INCOMPLETE_FAILED':
    case 'GET_RECEIVING_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_RECEIVING': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'SUBMIT_RECEINING_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'SUBMIT_RECEINING_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'SUBMIT_RECEIVING_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'MARK_AS_COMPLETE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'MARK_AS_COMPLETE_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'MARK_AS_COMPLETE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'RECREATE_SKU_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'RECREATE_SKU_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'RECREATE_SKU_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CLEAR_NEW_RECEIVED': {
      return {
        ...state,
        newReceived: '',
        newWorkOrder: []
      };
    }
    case 'GET_COMPANIES_FOR_RECEIVING_REQUEST': {
      return {
        ...state,
        fetchingCompanies: true
      };
    }
    case 'GET_COMPANIES_FOR_RECEIVING_SUCCESS': {
      return {
        ...state,
        fetchingCompanies: false,
        ...action.payload
      };
    }
    case 'GET_COMPANIES_FOR_RECEIVING_FAILED': {
      return {
        ...state,
        fetchingCompanies: false
      };
    }
    case 'UPDATE_PACK_COUNT_FOR_RECEIVING_REQUEST': {
      return {
        ...state,
        updatePackcount: {
          ...state.updatePackcount,
          fetching: true
        }
      }
    }
    case 'UPDATE_PACK_COUNT_FOR_RECEIVING_SUCCESS': {
      return {
        ...state,
        ...action.payload
      }
    }
    case 'UPDATE_PACK_COUNT_FOR_RECEIVING_FAILED': {
      return {
        ...state,
        updatePackcount: {
          ...state.updatePackcount,
          fetching: false
        }
      }
    }
    case 'SET_IS_UPDATED_PACKCOUNT_FALSE': {
      return {
        ...state,
        updatePackcount: {
          ...state.updatePackcount,
          newPackcountReceived: {}
        }
      }
    }
    case 'GET_LOCATIONS_BY_USER_FOR_RECEIVING_REQUEST':
    case 'GET_VENDORS_BY_USER_FOR_RECEIVING_REQUEST': {
      return {
        ...state,
        internalStorage: {
          ...state.internalStorage,
          fetchingLocations: true,
          fetchingVendors: true
        }
      };
    }
    case 'GET_VENDORS_BY_USER_FOR_RECEIVING_SUCCESS':
    case 'GET_LOCATIONS_BY_USER_FOR_RECEIVING_SUCCESS': {
      return {
        ...state,
        internalStorage: {
          ...state.internalStorage,
          fetchingLocations: false,
          fetchingVendors: false,
          ...action.payload
        }
      };
    }
    case 'SAVE_NEW_INTERNAL_LOCATION_FOR_RECEIVING_REQUEST': {
      return {
        ...state,
        internalStorage: {
          ...state.internalStorage,
          fetchingNewLocation: true
        }
      };
    }
    case 'SAVE_NEW_INTERNAL_LOCATION_FOR_RECEIVING_FAILED':
    case 'SAVE_NEW_INTERNAL_LOCATION_FOR_RECEIVING_SUCCESS': {
      return {
        ...state,
        internalStorage: {
          ...state.internalStorage,
          fetchingNewLocation: false
        }
      };
    }
    case 'SAVE_STORAGE_ITEM_FOR_RECEIVING_REQUEST': {
      return {
        ...state,
        internalStorage: {
          ...state.internalStorage,
          fetchingNewStorage: true
        }
      };
    }
    case 'SAVE_STORAGE_ITEM_FOR_RECEIVING_FAILED':
    case 'SAVE_STORAGE_ITEM_FOR_RECEIVING_SUCCESS': {
      return {
        ...state,
        internalStorage: {
          ...state.internalStorage,
          fetchingNewStorage: false
        }
      };
    }
    default:
      return state;
  }
};

export default inboundFlow;
