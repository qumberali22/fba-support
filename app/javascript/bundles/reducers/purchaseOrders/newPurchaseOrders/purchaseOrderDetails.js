
const initialState = {
  fetching: false,
  restockLoading: false,
  purchaseOrders: [],
  total_records: 0,
  validatedOrders: [],
  selectedItems: [],
  fetchingForDrawer: false,
  companyAddresses: [],
  vendorAddresses: [],
  vendorId: -1,
  pendingPoIndex: {},
  updatedPurchaseOrder: {},
  vendorName: '',
  company: {},
  vendors: [],
  restockObj: {
    sku: null,
    sold_units: null,
    days_of_sale: null,
    sales_velocity: null,
    reorder_quantity: null,
    fulfillable_quantity: null,
    already_ordered_amount: null
  },
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 100
  }
};

const purchaseOrderDetails = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_COMPANY_ADDRESSES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        companyAddresses: [...action.payload]
      };
    }
    case 'CLEAR_SELECTED_ITEMS_PO_DETAILS_PAGE': {
      return {
        ...state,
        selectedItems: []
      };
    }
    case 'SET_SELECTED_ITEMS_PO_DETAILS_PAGE': {
      return {
        ...state,
        selectedItems: action.payload
      };
    }
    case 'CLEAR_UPDATED_ROW_FOR_PURCHASE_ORDER': {
      return {
        ...state,
        updatedPurchaseOrder: {}
      };
    }
    case 'SET_FILTERS_PURCHASE_ORDER_DETAILS':
    case 'SET_SORT_OPTIONS_PURCHASE_ORDER_DETAILS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_BASE_64_IMAGE_REQUEST':
    case 'VALIDATE_SELECTED_ITEMS_FOR_ORDER_CONFIRMATION_REQUEST': {
      return {
        ...state,
        fetchingForDrawer: true
      };
    }
    case 'SEND_UNGATED_ORDER_ITEMS_REQUEST': {
      return {
        ...state,
        fetchingForDrawer: true
      };
    }
    case 'GET_BASE_64_IMAGE_SUCCESS':
    case 'GET_BASE_64_IMAGE_FAILED': {
      return {
        ...state,
        fetchingForDrawer: false
      };
    }
    case 'VALIDATE_SELECTED_ITEMS_FOR_ORDER_CONFIRMATION_SUCCESS': {
      const { validatedOrders } = action.payload;
      return {
        ...state,
        validatedOrders,
        fetchingForDrawer: false
      };
    }
    case 'VALIDATE_SELECTED_ITEMS_FOR_ORDER_CONFIRMATION_FAILED': {
      return {
        ...state,
        fetchingForDrawer: false
      };
    }
    case 'SEND_UNGATED_ORDER_ITEMS_FAILED': {
      return {
        ...state,
        fetchingForDrawer: false
      };
    }
    case 'GET_RESTOCK_STATISTIC_FAILED':
    case 'GET_RESTOCK_STATISTIC_REQUEST': {
      return {
        ...state,
        restockLoading: true
      };
    }
    case 'GET_RESTOCK_STATISTIC_SUCCESS': {
      return {
        ...state,
        restockLoading: false,
        restockObj: action.payload
      };
    }
    case 'CLEAR_RESTOCK_OBJ': {
      return {
        ...state,
        restockLoading: false,
        restockObj: {
          sku: null,
          sold_units: null,
          days_of_sale: null,
          sales_velocity: null,
          reorder_quantity: null,
          fulfillable_quantity: null,
          already_ordered_amount: null
        }
      };
    }
    case 'PURCHASE_ORDER_CONFRIM_EMAIL_REQUEST':
    case 'UPDATE_PURCHASE_ORDER_ITEM_REQUEST':
    case 'CONFIRM_PURCHASE_ORDER_ITEMS_REQUEST':
    case 'DELETE_PURCHASE_ORDER_ITEMS_REQUEST':
    case 'REFRESH_PURCHASE_ORDER_ITEMS_REQUEST':
    case 'SAVE_VENDOR_ADDRESSES_REQUEST':
    case 'GET_VENDOR_ADDRESSES_REQUEST':
    case 'SAVE_COMPANY_ADDRESSES_REQUEST':
    case 'GET_COMPANY_ADDRESSES_REQUEST':
    case 'GET_PURCHASE_ORDER_DETAILS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'CLEAR_PURCHASE_ORDERS_DETAILS_STATE': {
      return {
        ...initialState
      };
    }
    case 'GET_VENDOR_ADDRESSES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        vendorAddresses: [...action.payload]
      };
    }
    case 'REFRESH_PURCHASE_ORDER_ITEMS_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'DELETE_PURCHASE_ORDER_ITEMS_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CLEAR_VALIDATED_ORDER_ITEMS': {
      return {
        ...state,
        validatedOrders: []
      };
    }
    case 'UPDATE_PURCHASE_ORDER_ITEM_SUCCESS': {
      const { updatedPurchaseOrder } = action.payload;
      return {
        ...state,
        fetching: false,
        updatedPurchaseOrder
      };
    }
    case 'GET_PURCHASE_ORDER_DETAILS_SUCCESS': {
      const {
        total_records,
        purchase_orders,
        company_addresses,
        vendor_addresses,
        vendor,
        company
      } = action.payload;
      const { id: vendorId, name: vendorName } = vendor;
      const { id, name, logo } = company;
      return {
        ...state,
        fetching: false,
        total_records,
        vendorId,
        vendorName,
        purchaseOrders: purchase_orders,
        companyAddresses: company_addresses,
        vendorAddresses: vendor_addresses,
        company: { id, name, logo }
      };
    }
    case 'SET_PAGINATION_PURCHASE_ORDER_DETAILS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'CONFIRM_PURCHASE_ORDER_ITEMS_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SEND_UNGATED_ORDER_ITEMS_SUCCESS': {
      const { pendingPoIndex } = action.payload;
      return {
        ...state,
        fetchingForDrawer: false,
        pendingPoIndex
      };
    }
    case 'CLEAR_PENDING_PO_INDEX': {
      return {
        ...state,
        pendingPoIndex: {}
      };
    }
    case 'PURCHASE_ORDER_CONFRIM_EMAIL_FAILED':
    case 'PURCHASE_ORDER_CONFRIM_EMAIL_SUCCESS':
    case 'UPDATE_PURCHASE_ORDER_ITEM_FAILED':
    case 'CONFIRM_PURCHASE_ORDER_ITEMS_FAILED':
    case 'DELETE_PURCHASE_ORDER_ITEMS_FAILED':
    case 'REFRESH_PURCHASE_ORDER_ITEMS_FAILED':
    case 'SAVE_VENDOR_ADDRESSES_FAILED':
    case 'SAVE_VENDOR_ADDRESSES_SUCCESS':
    case 'GET_VENDOR_ADDRESSES_FAILED':
    case 'SAVE_COMPANY_ADDRESSES_SUCCESS':
    case 'SAVE_COMPANY_ADDRESSES_FAILED':
    case 'GET_COMPANY_ADDRESSES_FAILED':
    case 'GET_PURCHASE_ORDER_DETAILS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    default:
      return state;
  }
};

export default purchaseOrderDetails;
