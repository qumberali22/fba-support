const initialState = {
  fetching: false,
  dailyHistory: [],
  filters: [],
  sortOptions: [],
  selectedItems: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  totalItems: 0
};

const Dashboard = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_DAILY_HISTORY_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_DAILY_HISTORY_SUCCESS': {
      return {
        ...state,
        ...action.payload,
        fetching: false
      };
    }
    case 'GET_DAILY_HISTORY_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }

    default:
      return state;
  }
};

export default Dashboard;
