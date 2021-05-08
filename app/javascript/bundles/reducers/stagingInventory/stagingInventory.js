const initialState = {
  fetching: false,
  fetchingUsers: [],
  workOrders: [],
  total: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  users: [],
  selectedWorkOrder: {},
  isCasePack: false,
  addToShipment: {
    fetching: false,
    addedToExistingShipment: false,
    shipments: [],
    total: 0,
    filters: [],
    pagination: {
      pageNumber: 1,
      pageSize: 25
    },
    isModalOpenAddToShipment: false
  },
  createNewShipment: {
    fetching: false,
    createPlan: false,
    choosePlan: false,
    workOrders: [],
    warehouses: [],
    plans: [],
    updatingQty: false
  },
  gatedActions: {
    fetching: false
  },
  fetchingLocations: false,
  locations: [],
  fetchingNewLocations: false,
  workOrderData: []
};

const stagingInventory = (state = initialState, action) => {
  switch (action.type) {

    case 'WORK_ORDER_DOWNLOAD_DATA_REQUEST': {
      return {
        ...state
      }
    }
    case 'WORK_ORDER_DOWNLOAD_DATA_SUCCESS':
    case 'WORK_ORDER_DOWNLOAD_DATA_FAILED': {
      return {
        ...state,
        ...action.payload
      }
    }
    case 'REMOVE_WORKORDER_FROM_BELT_REQUEST':
    case 'GET_STAGING_INVENTORY_REQUEST':
    case 'PUT_TO_STORAGE_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'SET_FILTERS_STAGING_INVENTORY': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'REMOVE_WORKORDER_FROM_BELT_SUCCESS':
    case 'GET_STAGING_INVENTORY_SUCCESS':
    case 'PUT_TO_STORAGE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'REMOVE_WORKORDER_FROM_BELT_FAILED':
    case 'GET_STAGING_INVENTORY_FAILED':
    case 'PUT_TO_STORAGE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_SORT_OPTIONS_STAGING_INVENTORY': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_PAGINATION_STAGING_INVENTORY': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'GET_FILTER_USERS_FOR_WORK_ORDER_REQUEST': {
      return {
        ...state,
        fetchingUsers: true
      };
    }
    case 'GET_LOCATIONS_BY_USER_FOR_WORK_ORDER_REQUEST': {
      return {
        ...state,
        fetchingLocations: true
      }
    }
    case 'SAVE_NEW_INTERNAL_LOCATION_FOR_WORK_ORDER_REQUEST': {
      return {
        ...state,
        fetchingNewLocations: true
      }
    }
    case 'SAVE_NEW_INTERNAL_LOCATION_FOR_WORK_ORDER_SUCCESS':
    case 'SAVE_NEW_INTERNAL_LOCATION_FOR_WORK_ORDER_SUCCESS': {
      return {
        ...state,
        fetchingNewLocations: false,
      }
    }
    case 'GET_LOCATIONS_BY_USER_FOR_WORK_ORDER_SUCCESS': {
      return {
        ...state,
        fetchingLocations: false,
        locations: action.payload
      }
    }
    case 'GET_FILTER_USERS_FOR_WORK_ORDER_SUCCESS': {
      return {
        ...state,
        fetchingUsers: false,
        ...action.payload
      };
    }
    case 'GET_FILTER_USERS_FOR_WORK_ORDER_FAILED': {
      return {
        ...state,
        fetchingUsers: false
      };
    }
    case 'GET_SHIPMENTS_FOR_WORK_ORDER_REQUEST': {
      return {
        ...state,
        addToShipment: {
          ...state.addToShipment,
          fetching: true
        }
      };
    }
    case 'GET_SHIPMENTS_FOR_WORK_ORDER_SUCCESS': {
      return {
        ...state,
        addToShipment: {
          ...state.addToShipment,
          fetching: false,
          ...action.payload
        }
      };
    }
    case 'GET_SHIPMENTS_FOR_WORK_ORDER_FAILED': {
      return {
        ...state,
        addToShipment: {
          ...state.addToShipment,
          fetching: false
        }
      };
    }
    case 'ADD_TO_EXISTING_SHIPMENT_REQUEST': {
      return {
        ...state,
        addToShipment: {
          ...state.addToShipment,
          fetching: true
        }
      };
    }
    case 'ADD_TO_EXISTING_SHIPMENT_SUCCESS': {
      return {
        ...state,
        addToShipment: {
          ...state.addToShipment,
          fetching: false,
          addedToExistingShipment: true
        }
      };
    }
    case 'ADD_TO_EXISTING_SHIPMENT_FAILED': {
      return {
        ...state,
        addToShipment: {
          ...state.addToShipment,
          fetching: false
        }
      };
    }
    case 'GET_WAREHOUSES_FOR_NEW_SHIPMENT_REQUEST': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          fetching: true
        }
      };
    }
    case 'GET_WAREHOUSES_FOR_NEW_SHIPMENT_SUCCESS': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          ...action.payload,
          fetching: false
        }
      };
    }
    case 'GET_WAREHOUSES_FOR_NEW_SHIPMENT_FAILED': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          fetching: false
        }
      };
    }
    case 'CREATE_PLAN_FOR_NEW_SHIPMENT_REQUEST': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          fetching: true
        }
      };
    }
    case 'CREATE_PLAN_FOR_NEW_SHIPMENT_SUCCESS': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          createPlan: true,
          fetching: false
        }
      };
    }
    case 'CREATE_PLAN_FOR_NEW_SHIPMENT_FAILED': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          createPlan: false,
          fetching: false
        }
      };
    }
    case 'SET_CREATE_PLAN_FOR_NEW_SHIPMENT_FALSE': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          createPlan: false
        }
      };
    }
    case 'GET_PLAN_FOR_NEW_SHIPMENT_REQUEST': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          fetching: true
        }
      };
    }
    case 'GET_PLAN_FOR_NEW_SHIPMENT_SUCCESS': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          ...action.payload,
          fetching: false
        }
      };
    }
    case 'GET_PLAN_FOR_NEW_SHIPMENT_FAILED': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          fetching: false
        }
      };
    }
    case 'CHOOSE_PLAN_FOR_NEW_SHIPMENT_REQUEST': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          fetching: true
        }
      };
    }
    case 'CHOOSE_PLAN_FOR_NEW_SHIPMENT_SUCCESS': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          ...action.payload,
          fetching: false,
          choosePlan: true
        }
      };
    }
    case 'CHOOSE_PLAN_FOR_NEW_SHIPMENT_FAILED': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          fetching: false,
          choosePlan: false
        }
      };
    }
    case 'SET_CHOOSE_PLAN_FOR_NEW_SHIPMENT_FALSE': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          choosePlan: false
        }
      };
    }
    case 'REST_PLAN_FOR_NEW_SHIPMENT': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          plans: []
        }
      };
    }
    case 'UPDATE_QTY_FOR_NEW_SHIPMENT_REQUEST': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          updatingQty: true
        }
      };
    }
    case 'UPDATE_QTY_FOR_NEW_SHIPMENT_SUCCESS': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          updatingQty: false,
          ...action.payload
        }
      };
    }
    case 'UPDATE_QTY_FOR_NEW_SHIPMENT_FAILED': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          updatingQty: false
        }
      };
    }
    case 'SAVE_COMPANY_ADDRESSES_STAGING_INVENTORY_REQUEST': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          fetching: true
        }
      };
    }
    case 'SAVE_COMPANY_ADDRESSES_STAGING_INVENTORY_SUCCESS': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          fetching: false
        }
      };
    }
    case 'SAVE_COMPANY_ADDRESSES_STAGING_INVENTORY_FAILED': {
      return {
        ...state,
        createNewShipment: {
          ...state.createNewShipment,
          fetching: false
        }
      };
    }
    case 'SET_FILTERS_ADD_TO_EXISTING_SHIPMENT': {
      return {
        ...state,
        addToShipment: {
          ...state.addToShipment,
          ...action.payload
        }
      };
    }
    case 'RESET_WORKORDER_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'RESET_WORKORDER_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'RESET_WORKORDER_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'DELETE_WORKORDER_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'DELETE_WORKORDER_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'DELETE_WORKORDER_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'OPEN_MODAL_ADD_TO_SHIPMENT': {
      return {
        ...state,
        addToShipment: {
          ...state.addToShipment,
          isModalOpenAddToShipment: true
        }
      };
    }
    case 'CLOSE_MODAL_ADD_TO_SHIPMENT': {
      return {
        ...state,
        addToShipment: {
          ...state.addToShipment,
          isModalOpenAddToShipment: false
        }
      };
    }
    case 'SET_SELECTED_VALUES_ON_ADD_TO_SHIPMENT': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'Make_ADDED_TO_EXISTING_SHIPMENT_FALSE': {
      return {
        ...state,
        addToShipment: {
          ...state.addToShipment,
          addedToExistingShipment: false
        }
      };
    }
    case 'GET_FBA_LABEL_FOR_WORKORDER_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_FBA_LABEL_FOR_WORKORDER_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_FBA_LABEL_FOR_WORKORDER_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'CHECK_SKU_FOR_GATED_ITEMS_REQUEST':
    case 'UPLOAD_IMAGE_FOR_GATED_ITEMS_REQUEST': {
      return {
        ...state,
        gatedActions: {
          ...state.gatedActions,
          fetching: true
        }
      }
    }
    case 'CHECK_SKU_FOR_GATED_ITEMS_FAILED':
    case 'CHECK_SKU_FOR_GATED_ITEMS_SUCCESS':
    case 'UPLOAD_IMAGE_FOR_GATED_ITEMS_FAILED':
    case 'UPLOAD_IMAGE_FOR_GATED_ITEMS_SUCCESS': {
      return {
        ...state,
        gatedActions: {
          ...state.gatedActions,
          fetching: false,
          ...action.payload
        }
      }
    }
    default:
      return state;
  }
};

export default stagingInventory;
