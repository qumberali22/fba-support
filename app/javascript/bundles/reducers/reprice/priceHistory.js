const initialState = {
  fetching: false,
  pricehistories: [],
  strategies: [],
  filters: {},
  sortOptions: {},
  selectedItems: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  totalHistories: 0
};

const PriceHistory = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_PRICE_HISTORY_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_PRICE_HISTORY_SUCCESS': {
      const { price_history_list: priceHistories, total_records: totalHistories } = action.payload;
      return {
        ...state,
        fetching: false,
        totalHistories,
        priceHistories
      };
    }
    case 'GET_PRICE_HISTORY_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_HISTORY_PAGINATION': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'SET_KEYWORD_FILTER_FOR_PRICE_HISTORY': {
      const { key } = action.payload;
      return {
        ...state,
        filters: key ? { keyword: { value: key } } : {}
      };
    }

    default:
      return state;
  }
};

export default PriceHistory;
