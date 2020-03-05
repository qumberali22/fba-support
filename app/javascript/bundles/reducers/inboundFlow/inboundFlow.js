const initialState = {
  fetching: false,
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
  companies: []
};

const inboundFlow = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_USERS_FOR_RECEIVING_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_USERS_FOR_RECEIVING_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_USERS_FOR_RECEIVING_FAILED': {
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
    case 'GET_RECEIVING_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_RECEIVING_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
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
        fetching: true
      };
    }
    case 'GET_COMPANIES_FOR_RECEIVING_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_COMPANIES_FOR_RECEIVING_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

export default inboundFlow;
