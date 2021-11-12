const initialState = {
  fetching: false,
  pagination: {
    page_num: 1,
    per_page: 25
  },
  total: 0,
  profitableProducts: [],
  removeForReasons: [],
  search_term: '',
  switchToggle: false,
  is_listing: true,
  loadingExportButton: false,
  suppliers: [],
  source_type: 'Amazon',
  dimension_loading: false
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_FILTER':
    case 'SET_SUPPLIER_FILTER': {
      return {
        ...state,
        fetching: true,
        ...action.payload
      }
    }

    case 'GETTING_SUPPLIERS_SUCCESS':
    case 'GETTING_SUPPLIERS_FAILED': {
      return {
        ...state,
        ...action.payload
      }
    }
    case 'SUBMIT_WALMART_FILE_FOR_JSON_FAILED':
    case 'SUBMIT_WALMART_FILE_FOR_JSON_SUCCESS':
    case 'SUBMIT_WALMART_FILE_FOR_JSON_REQUEST': {
      return {
        ...state,
        ...action.payload
      }
    }
    case 'SET_SWITCH_TOGGLER_VALUE': {
      return {
        ...state,
        is_listing: action.payload
      }
    }
    case 'GET_LIST_MATCHES_REQUEST':
    case 'DELETE_ITEM_REQUEST':
    case 'GET_REMOVAL_SUGGESTIONS_REQUEST':
    case 'DROPSHIPPING_VERIFICATION_REQUEST': {
      return {
        ...state,
        fetching: true
      }
    }

    case 'EDIT_DIMENSIONS_REQUEST': {
      return {
        ...state,
        dimension_loading: true
      }
    }
    case 'EDIT_DIMENSIONS_FAILED':
    case 'EDIT_DIMENSIONS_SUCCESS': {
      return {
        ...state,
        dimension_loading: false
      }
    }

    case 'GET_LIST_MATCHES_SUCCESSFULL': {
      return {
        ...state,
        fetching: false,
        profitableProducts: action.payload.list,
        total: action.payload.total
      }
    }
    case 'GET_LIST_MATCHES_FAILED':
    case 'DELETE_ITEM_SUCCESS':
    case 'DELETE_ITEM_FAILED':
    case 'GET_REMOVAL_SUGGESTIONS_FAILED':
    case 'GET_REMOVAL_SUGGESTIONS_SUCCESS':
    case 'DROPSHIPPING_VERIFICATION_SUCCESS':
    case 'DROPSHIPPING_VERIFICATION_FAILED': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }

    case 'GET_LISTING_REPORT_REQUEST': {
      return {
        ...state,
        loadingExportButton: true
      }
    }

    case 'GET_LISTING_REPORT_SUCCESS':
    case 'GET_LISTING_REPORT_FAILED': {
      return {
        ...state,
        loadingExportButton: false
      }
    }

    case 'SET_PAGE_NUMBER': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_PER_PAGE': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }

    default:
      return state;
  }
};

export default reducer;
