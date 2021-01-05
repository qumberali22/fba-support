const initialState = {
  fetchingForOrders: false,
  orders: [],
  total_records: 0,
  pagination: {
    page_no: 1,
    per_page: 25,
  },
  filters: [],
};


const dropShipOrders = (state = initialState, action) => {
  switch (action.type) {
    case 'GETTING_ORDERS_REQUEST':
    case 'UPDATE_RETAILER_PURCHASE_COST_REQUEST': {
      return {
        ...state,
        fetchingForOrders: true
      }
    }
    case 'GETTING_ORDERS_SUCCESS':
    case 'UPDATE_RETAILER_PURCHASE_COST_SUCCESS':
    case 'UPDATE_RETAILER_PURCHASE_COST_FAILED': {
      return {
        ...state,
        ...action.payload,
        fetchingForOrders: false,
      }
    }
    case 'GETTING_ORDERS_FAILED': {
      return {
        ...state,
        fetchingForOrders: false
      }
    }
    case 'SET_ORDERS_PAGE_NO_PAGINATION':
    case 'SET_ORDERS_PER_PAGE_PAGINATION': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_FILTER_DROP_SHIPS': {
      return {
        ...state,
        ...action.payload
      }
    }
    default: {
      return state;
    }
  }
}

export default dropShipOrders;