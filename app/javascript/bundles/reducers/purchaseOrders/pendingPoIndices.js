
const initialState = {
  fetching: false,
  fetchingVendors: false,
  purchaseOrders: [],
  total_records: 0,
  vendors: [],
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  }
};

const pendingPoIndices = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_FILTERS_PENDING_PO_INDICES':
    case 'SET_SORT_OPTIONS_PENDING_PO_INDICES': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_VENDORS_FOR_PENDING_PO_INDICES_REQUEST': {
      return {
        ...state,
        fetchingVendors: true
      };
    }
    case 'EXPORT_PO_FOR_EXPIRY_DATES_REQUEST':
    case 'GET_RECON_EXCEL_REQUEST':
    case 'GET_EXPORT_PENDING_PO_INDICES_REQUEST':
    case 'GET_BASE_64_IMAGE_FOR_PENDING_PO_INDICES_REQUEST':
    case 'UPDATE_PENDING_PO_INDICES_REQUEST':
    case 'GET_PENDING_PO_INDICES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_PENDING_PO_INDICES_SUCCESS': {
      const { total_records, pending_po_indices } = action.payload;
      return {
        ...state,
        fetching: false,
        total_records,
        purchaseOrders: pending_po_indices
      };
    }
    case 'EXPORT_PO_FOR_EXPIRY_DATES_SUCCESS':
    case 'EXPORT_PO_FOR_EXPIRY_DATES_FAILED':
    case 'GET_RECON_EXCEL_FAILED':
    case 'GET_RECON_EXCEL_SUCCESS':
    case 'GET_EXPORT_PENDING_PO_INDICES_SUCCESS':
    case 'UPDATE_PENDING_PO_INDICES_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_PENDING_PO_INDICES': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'GET_EXPORT_PENDING_PO_INDICES_FAILED':
    case 'GET_BASE_64_IMAGE_FOR_PENDING_PO_INDICES_SUCCESS':
    case 'GET_BASE_64_IMAGE_FOR_PENDING_PO_INDICES_FAILED':
    case 'UPDATE_PENDING_PO_INDICES_FAILED':
    case 'GET_PENDING_PO_INDICES_FAILED':
    case 'GET_VENDORS_FOR_PENDING_PO_INDICES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_VENDORS_FOR_PENDING_PO_INDICES_SUCCESS': {
      return {
        ...state,
        fetchingVendors: false,
        vendors: [...action.payload]
      };
    }
    default:
      return state;
  }
};

export default pendingPoIndices;
