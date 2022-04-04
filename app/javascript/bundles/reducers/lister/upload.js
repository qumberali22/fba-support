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
  vacation_mode: false,
  fetching_vacation_mode: false,
  loadingExportButton: false,
  suppliers: [],
  source_type: 'Amazon',
  dimension_loading: false,
  fetchingSourceItemIdentifier: false,
  source_item_identifier_obj: {
    source_item_identifier: '',
    source_url: '',
    platform: ''
  },
  source_loading: false,
  supplier_loading: false,
  packageDimensions: {},
  fetching_account_manual_refreshing_status: false,
  account_manual_refreshing_status: false,
  listing_type: 'Walmart'
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_FILTER':
    case 'SET_LISTING_TYPE_FILTER':
    case 'SET_SUPPLIER_FILTER': {
      return {
        ...state,
        fetching: true,
        ...action.payload
      }
    }
    case 'GET_VACATION_STATUS_REQUEST': {
      return {
        ...state,
        fetching_vacation_mode: true
      }
    }

    case 'UPDATE_ACTIVE_ACCOUNT_STATUS_REQUEST': {
      return {
        ...state,
        fetching_vacation_mode: true
      }
    }
    case 'UPDATE_ACTIVE_ACCOUNT_STATUS_SUCCESS':
    case 'UPDATE_ACTIVE_ACCOUNT_STATUS_FAILED': {
      return {
        ...state,
        fetching_vacation_mode: false,
        ...action.payload
      }
    }

    case 'GET_VACATION_STATUS_SUCCESS':
    case 'GET_VACATION_STATUS_FAILED': {
      return {
        ...state,
        fetching_vacation_mode: false,
        ...action.payload
      }
    }

    case 'GET_SOURCE_ITEM_IDENTIFIER_REQUEST': {
      return {
        ...state,
        fetchingSourceItemIdentifier: true
      }
    }

    case 'GET_SOURCE_ITEM_IDENTIFIER_SUCCESS': {
      return {
        ...state,
        source_item_identifier_obj: {
          ...action.payload
        },
        fetchingSourceItemIdentifier: false
      }
    }

    case 'GET_SOURCE_ITEM_IDENTIFIER_FAILED': {
      return {
        ...state,
        fetchingSourceItemIdentifier: false,
        source_item_identifier_obj: {
          source_item_identifier: '',
          source_url: '',
          platform: ''
        }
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
    case 'SET_SWITCH_VACTION_MODE': {
      return {
        ...state,
        vacation_mode: action.payload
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

    case 'SET_PAGE_NUMBER_FOR_UPLOAD': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }
    case 'SET_PER_PAGE_FOR_UPLOAD': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      }
    }

    case 'FETCH_ACCOUNT_MANUAL_REFRESHING_STATUS_REQUEST': {
      return {
        ...state,
        fetching_account_manual_refreshing_status: true
      }
    }
    case 'FETCH_ACCOUNT_MANUAL_REFRESHING_STATUS_SUCCESS': {
      return {
        ...state,
        fetching_account_manual_refreshing_status: false,
        ...action.payload
      }
    }
    case 'FETCH_ACCOUNT_MANUAL_REFRESHING_STATUS_FAILED': {
      return {
        ...state,
        fetching_account_manual_refreshing_status: false,
      }
    }
    case 'GET_SOURCE_DIMENSIONS_SUCCESSFULL': {
      return {
        ...state,
        packageDimensions: action.payload.package_dimensions,
        source_loading: false
      };
    }
    case 'GET_SOURCE_DIMENSIONS_FAILED': {
      return {
        ...state,
        packageDimensions: {},
        source_loading: false
      };
    }
    case 'GET_SOURCE_DIMENSIONS_REQUEST': {
      return {
        ...state,
        source_loading: true
      };
    }
    case 'UPDATE_SUPPLIER_DETAILS_FAILED':
    case 'UPDATE_SUPPLIER_DETAILS_SUCCESSFULL': {
      return {
        ...state,
        supplier_loading: false
      };
    }
    case 'UPDATE_SUPPLIER_DETAILS_REQUEST': {
      return {
        ...state,
        supplier_loading: true
      };
    }

    default:
      return state;
  }
};

export default reducer;
