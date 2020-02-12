const initialState = {
  fetching: false,
  skus: [],
  total_records: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const affiliateInvoices = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_PAGINATION_FOR_PROFIT_CALCULATION_MANAGER_INVOICES': {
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

export default affiliateInvoices;
