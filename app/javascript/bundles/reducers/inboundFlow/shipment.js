const initialState = {
  fetching: false,
  shipments: [],
  total: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  users: []
};

const inboundFlow = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_USERS_FOR_SHIPMENT_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_USERS_FOR_SHIPMENT_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_USERS_FOR_SHIPMENT_FAILED': {
      return {
        ...state
      };
    }
    case 'SET_FILTERS_SHIPMENT': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_SHIPMENT': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_SHIPMENT_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_SHIPMENT_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_SHIPMENT_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_SHIPMENT': {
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

export default inboundFlow;
