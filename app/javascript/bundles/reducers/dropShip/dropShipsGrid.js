
const initialState = {
  fetching: false,
  filters: [],
  sortOptions: {},
  dropShips: [],
  total_records: 0,
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const dropShipsGrid = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_PAGINATION_DROP_SHIPS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'SET_SORT_OPTIONS_FOR_DROP_SHIPS': {
      return {
        ...state,
        ...action.payload
      };
    }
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
    case 'GET_DROP_SHIPS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

export default dropShipsGrid;
