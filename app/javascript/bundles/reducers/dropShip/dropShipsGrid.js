
const initialState = {
  fetching: false,
  filters: [],
  dropShips: [],
  total_records: 0,
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  supplier: {}
};

const dropShipsGrid = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_FILTER_DROP_SHIPS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_PAGINATION_DROP_SHIPS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'UPDATE_DROP_SHIP_REQUEST':
    case 'REMOVE_DROP_SHIP_REQUEST':
    case 'GET_DROP_SHIPS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_DROP_SHIPS_SUCCESS': {
      const { drop_ship_mappings, total_records } = action.payload;
      return {
        ...state,
        fetching: false,
        total_records,
        dropShips: drop_ship_mappings
      };
    }
    case 'REMOVE_DROP_SHIP_SUCCESS':
    case 'UPDATE_DROP_SHIP_SUCCESS':
    case 'UPDATE_DROP_SHIP_FAILED':
    case 'REMOVE_DROP_SHIP_FAILED':
    case 'GET_DROP_SHIPS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'FETCHING_SUPPLIER_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }
    case 'FETCHING_SUPPLIER_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'FETCHING_SUPPLIER_FAILED': {
      return {
        ...state,
        fetching: false
      }
    }
    case 'UPDATING_SUPPLIER_REQUEST': {
      return {
        ...state
      };
    }
    case 'UPDATING_SUPPLIER_SUCCESS': {
      return {
        ...state
      };
    }
    case 'UPDATING_SUPPLIER_FAILED': {
      return {
        ...state
      };
    }
    default:
      return state;
  }
};

export default dropShipsGrid;
