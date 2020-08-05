const initialState = {
  fetching: false,
  shipments: [],
  total: 0,
  filters: [],
  sortOptions: {},
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  inboundShipmentItems: [],
  isShipmentDrawerOpen: false,
  selectedShipmentId: '',
  users: [],
  mix2DLabel: {
    fetching: false,
    looseItems: [],
    filters: [],
    qtyUpdated: false,
    searchedlooseItems: []
  },
  isMix2DModalOpen: false,
  shipmentLocataions: {
    fetching: false,
    locations: [],
    filters: []
  },
  sync: {
    fetching: false
  }
};

const inboundFlow = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_USERS_FOR_SHIPMENT_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_USERS_FOR_SHIPMENT_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_USERS_FOR_SHIPMENT_FAILED': {
      return {
        ...state
      };
    }
    case 'SET_FILTERS_SHIPMENT': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_SORT_OPTIONS_SHIPMENT': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_SHIPMENT_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_SHIPMENT_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_SHIPMENT_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_SHIPMENT': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'GET_SHIPMENT_ITEMS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_SHIPMENT_ITEMS_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'GET_SHIPMENT_ITEMS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'OPEN_MIX_2D_MODAL': {
      return {
        ...state,
        isMix2DModalOpen: true
      };
    }
    case 'CLOSE_MIX_2D_MODAL': {
      return {
        ...state,
        isMix2DModalOpen: false
      };
    }
    case 'GET_LOOSE_ITEMS_BY_SHIPMENT_REQUEST': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          fetching: true
        }
      };
    }
    case 'GET_LOOSE_ITEMS_BY_SHIPMENT_SUCCESS': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          fetching: false,
          ...action.payload
        }
      };
    }
    case 'GET_LOOSE_ITEMS_BY_SHIPMENT_FAILED': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          fetching: false
        }
      };
    }
    case 'UPDATE_QTY_MIX_2D_REQUEST': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel
        }
      };
    }
    case 'UPDATE_QTY_MIX_2D_SUCCESS': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          qtyUpdated: true
        }
      };
    }
    case 'UPDATE_QTY_MIX_2D_FAILED': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          qtyUpdated: false
        }
      };
    }
    case 'SET_UPDATE_QTY_FALSE_FOR_MIX_2D_LABEL': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          qtyUpdated: false
        }
      };
    }
    case 'SET_FILTER_FOR_MIX_2D': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          ...action.payload
        }
      };
    }
    case 'SEARCH_LOOSE_ITEMS_FOR_MIX_2D_LABEL_REQUEST': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          fetching: true
        }
      };
    }
    case 'SEARCH_LOOSE_ITEMS_FOR_MIX_2D_LABEL_SUCCESS': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          fetching: false,
          ...action.payload
        }
      };
    }
    case 'SEARCH_LOOSE_ITEMS_FOR_MIX_2D_LABEL_FAILED': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          fetching: false
        }
      };
    }
    case 'CLEAR_SEARCH_LOOSE_ITEMS_FOR_MIX_2D_LABEL': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          searchedlooseItems: []
        }
      };
    }
    case 'REMOVE_ITEM_FROM_SHIPMENT_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'REMOVE_ITEM_FROM_SHIPMENT_SUCCESS': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'REMOVE_ITEM_FROM_SHIPMENT_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'OPEN_DRAWER_FOR_SHIPMENT_ITEMS': {
      return {
        ...state,
        isShipmentDrawerOpen: true
      };
    }
    case 'CLOSE_DRAWER_FOR_SHIPMENT_ITEMS': {
      return {
        ...state,
        isShipmentDrawerOpen: false
      };
    }
    case 'SET_SELECTED_SHIPMENT_ID_FOR_SHIPMENT': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'ATTACH_LOCATION_FOR_SHIPMENT_REQUEST': {
      return {
        ...state,
        shipmentLocataions: {
          ...state.shipmentLocataions,
          fetching: true
        }
      };
    }
    case 'ATTACH_LOCATION_FOR_SHIPMENT_SUCCESS': {
      return {
        ...state,
        shipmentLocataions: {
          ...state.shipmentLocataions,
          fetching: false
        }
      };
    }
    case 'ATTACH_LOCATION_FOR_SHIPMENT_FAILED': {
      return {
        ...state,
        shipmentLocataions: {
          ...state.shipmentLocataions,
          fetching: false
        }
      };
    }
    case 'MARK_AS_SHIPPED_FOR_SHIPMENT_REQUEST': {
      return {
        ...state,
        shipmentLocataions: {
          ...state.shipmentLocataions,
          fetching: true
        }
      };
    }
    case 'MARK_AS_SHIPPED_FOR_SHIPMENT_SUCCESS': {
      return {
        ...state,
        shipmentLocataions: {
          ...state.shipmentLocataions,
          fetching: false
        }
      };
    }
    case 'MARK_AS_SHIPPED_FOR_SHIPMENT_FAILED': {
      return {
        ...state,
        shipmentLocataions: {
          ...state.shipmentLocataions,
          fetching: false
        }
      };
    }
    case 'GET_FBA_LABEL_FOR_SHIPMENT_REQUEST': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          fetching: true
        }
      };
    }
    case 'GET_FBA_LABEL_FOR_SHIPMENT_SUCCESS': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          fetching: false
        }
      };
    }
    case 'GET_FBA_LABEL_FOR_SHIPMENT_FAILED': {
      return {
        ...state,
        mix2DLabel: {
          ...state.mix2DLabel,
          fetching: false
        }
      };
    }
    case 'CREATE_NEW_LOCATIONS_FOR_SHIPMENT_REQUEST':
    case 'REMOVE_FROM_LOCATIONS_FOR_SHIPMENT_REQUEST':
    case 'SHOW_ALL_LOCATIONS_FOR_SHIPMENT_REQUEST': {
      return {
        ...state,
        shipmentLocataions: {
          ...state.shipmentLocataions,
          fetching: true
        }
      }
    }
    case 'CREATE_NEW_LOCATIONS_FOR_SHIPMENT_SUCCESS':
    case 'REMOVE_FROM_LOCATIONS_FOR_SHIPMENT_SUCCESS':
    case 'SHOW_ALL_LOCATIONS_FOR_SHIPMENT_SUCCESS': {
      return {
        ...state,
        shipmentLocataions: {
          ...state.shipmentLocataions,
          fetching: false,
          ...action.payload
        }
      }
    }
    case 'CREATE_NEW_LOCATIONS_FOR_SHIPMENT_FAILED':
    case 'REMOVE_FROM_LOCATIONS_FOR_SHIPMENT_FAILED':
    case 'SHOW_ALL_LOCATIONS_FOR_SHIPMENT_FAILED': {
      return {
        ...state,
        shipmentLocataions: {
          ...state.shipmentLocataions,
          fetching: false
        }
      }
    }
    case 'SET_FILTER_FOR_SHIPMENT_LOCATIONS': {
      return {
        ...state,
        shipmentLocataions: {
          ...state.shipmentLocataions,
          ...action.payload
        }
      }
    }
    case 'SYNC_FOR_SHIPMENT_REQUEST': {
      return {
        ...state,
        sync: {
          ...state.sync,
          fetching: true
        }
      }
    }
    case 'SYNC_FOR_SHIPMENT_FAILED':
    case 'SYNC_FOR_SHIPMENT_SUCCESS': {
      return {
        ...state,
        sync: {
          ...state.sync,
          fetching: false
        }
      }
    }
    default:
      return state;
  }
};

export default inboundFlow;
