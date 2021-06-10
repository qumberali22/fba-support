import axios from 'axios';
import React from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import { findIndex, isEmpty } from 'lodash';
import { notification } from 'antd';

export const setUserFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().shipment;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: 'in',
        value: userId
      });
    }
  } else if (userId) {
    filters[filterIndex].value = userId;
  } else if (!userId) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_SHIPMENT', payload: { filters } });
};

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_SHIPMENT_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/inbound_shipments/users'
  })
    .then(({ data }) => dispatch({ type: 'GET_USERS_FOR_SHIPMENT_SUCCESS', payload: data }))
    .catch((error) => {
      notification.error({
        message: 'GET USERS FOR SHIPMENT',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_USERS_FOR_SHIPMENT_FAILED' });
    });
};

export const getShipments = () => (dispatch, getState) => {
  dispatch({ type: 'GET_SHIPMENT_REQUEST' });

  const { filters, pagination } = getState().shipment;
  const { pageNumber, pageSize } = pagination;

  return axios({
    method: 'get',
    url: '/api/v2/inbound_shipments',
    params: {
      per_page: pageSize,
      page_num: pageNumber,
      filters_hash: {
        filters
      }
    }
  })
    .then(({ data }) => {
      const { total_records: total, inbound_shipments: shipments } = data;
      dispatch({
        type: 'GET_SHIPMENT_SUCCESS',
        payload: {
          total,
          shipments
        }
      });
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;
      notification.error({
        message: 'GET SHIPMENT',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_SHIPMENT_FAILED' });
    });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_SHIPMENT', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_SHIPMENT', payload: { pageSize } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().shipment;

  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: 'contains',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_CUSTOMER_INVOICES', payload: { filters } });
};

export const setGridFilters = (gridfilters) => (dispatch) => {
  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters: gridfilters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_SHIPMENT', payload: { sortOptions } });
};

export const getShipmentItems = ({ id }) => (dispatch) => {
  dispatch({ type: 'GET_SHIPMENT_ITEMS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/inbound_shipments/${id}/inbound_shipment_items`
  })
    .then(({ data }) => {
      const { inbound_shipment_items: inboundShipmentItems } = data || {};
      dispatch({
        type: 'GET_SHIPMENT_ITEMS_SUCCESS',
        payload: { inboundShipmentItems }
      });
    })
    .catch((error) => {
      notification.error({
        message: 'GET SHIPMENT ITEMS',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_SHIPMENT_ITEMS_FAILED' });
    });
};

export const openMix2DModal = () => (dispatch) => {
  dispatch({ type: 'OPEN_MIX_2D_MODAL' });
};

export const closeMix2DModal = () => (dispatch) => {
  dispatch({ type: 'CLOSE_MIX_2D_MODAL' });
};

export const getLooseItemsByShipment = () => (dispatch, getState) => {
  const { mix2DLabel } = getState().shipment;
  const { filters } = mix2DLabel || {};
  dispatch({ type: 'GET_LOOSE_ITEMS_BY_SHIPMENT_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/outbound_shipments/list_work_order',
    params: {
      page_num: 1,
      per_page: 200,
      filters_hash: {
        filters
      }
    }
  })
    .then(({ data }) => {
      let {
        work_orders: looseItems
      } = data;

      if (looseItems && looseItems.length) {
        looseItems = looseItems.filter(({
          boxable_quantity: boxableQuantity
        }) => boxableQuantity > 0);
      }

      dispatch({
        type: 'GET_LOOSE_ITEMS_BY_SHIPMENT_SUCCESS',
        payload: { looseItems }
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      if (!(isEmpty(data)) && (data.message)) {
        notification.error({
          message: 'GET LOOSE ITEMS',
          description: data.message,
          top: 65
        });
        return dispatch({ type: 'GET_LOOSE_ITEMS_BY_SHIPMENT_FAILED' });
      }
      notification.error({
        message: 'GET LOOSE ITEMS',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'GET_LOOSE_ITEMS_BY_SHIPMENT_FAILED' });
    });
};

export const updateQtyMix2D = ({ boxCount, shipmentId, workOrders }) => (dispatch) => {
  dispatch({ type: 'UPDATE_QTY_MIX_2D_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/outbound_shipments/print_mix_2d_barcode',
    data: {
      box_count: boxCount,
      shipment_id: shipmentId,
      work_orders: workOrders
    }
  })
    .then(() => {
      dispatch({
        type: 'UPDATE_QTY_MIX_2D_SUCCESS'
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      if (!(isEmpty(data)) && (data.message)) {
        notification.error({
          message: 'UPDATE QTY MIX 2D LABEL',
          description: data.message,
          top: 65
        });
        return dispatch({ type: 'UPDATE_QTY_MIX_2D_FAILED' });
      }
      notification.error({
        message: 'UPDATE QTY MIX 2D LABEL',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'UPDATE_QTY_MIX_2D_FAILED' });
    });
};

export const setUpdateQtyFalse = () => (dispatch) => dispatch({ type: 'SET_UPDATE_QTY_FALSE_FOR_MIX_2D_LABEL' });

export const setKeywordFilterForMix2DLabel = ({ keyword }) => (dispatch, getState) => {
  const { mix2DLabel } = getState().shipment;
  const { filters } = mix2DLabel || {};

  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: 'contains',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTER_FOR_MIX_2D', payload: { filters } });
};

export const setShipmentFilterForMix2DLabel = ({ shipmentId }) => (dispatch, getState) => {
  const { mix2DLabel } = getState().shipment;
  const { filters } = mix2DLabel || {};

  const filterIndex = findIndex(filters, { field: 'shipment_id' });
  if (filterIndex === -1) {
    if (shipmentId) {
      filters.push({
        field: 'shipment_id',
        operator: 'contains',
        value: shipmentId
      });
    }
  } else if (shipmentId) {
    filters[filterIndex].value = shipmentId;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTER_FOR_MIX_2D', payload: { filters } });
};

export const searchLooseItems = ({ shipmentId, fnsku }) => (dispatch) => {
  dispatch({ type: 'SEARCH_LOOSE_ITEMS_FOR_MIX_2D_LABEL_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/outbound_shipments/list_work_order',
    params: {
      filters_hash: {
        filters: [{
          field: 'shipment_id',
          value: shipmentId
        }, {
          field: 'keyword',
          value: fnsku
        }]
      }
    }
  })
    .then(({ data }) => {
      let {
        work_orders: searchedlooseItems
      } = data;

      if (searchedlooseItems && searchedlooseItems.length) {
        searchedlooseItems = searchedlooseItems.filter(({
          boxable_quantity: boxableQuantity
        }) => boxableQuantity > 0);
      }

      dispatch({
        type: 'SEARCH_LOOSE_ITEMS_FOR_MIX_2D_LABEL_SUCCESS',
        payload: { searchedlooseItems }
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      if (!(isEmpty(data)) && (data.message)) {
        notification.error({
          message: 'GET LOOSE ITEMS',
          description: data.message,
          top: 65
        });
        return dispatch({ type: 'SEARCH_LOOSE_ITEMS_FOR_MIX_2D_LABEL_FAILED' });
      }
      notification.error({
        message: 'GET LOOSE ITEMS',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'SEARCH_LOOSE_ITEMS_FOR_MIX_2D_LABEL_FAILED' });
    });
};

export const clearSearchForMix2D = () => (dispatch) => {
  dispatch({ type: 'CLEAR_SEARCH_LOOSE_ITEMS_FOR_MIX_2D_LABEL' });
};

export const setUserFilterFromReceiving = ({ user }) => (dispatch, getState) => {
  const { id: userId } = user || {};
  const { users = [], filters } = getState().shipment;

  const isUserExist = users.some(({ id }) => id === userId);
  if (!isUserExist && user && Object.keys(user).length) {
    users.push(user);
  }

  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: 'in',
        value: userId
      });
    }
  } else if (userId) {
    filters[filterIndex].value = userId;
  } else if (!userId) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_SHIPMENT', payload: { filters, users } });
};

export const removeItemFromShiment = ({ id }) => (dispatch) => {
  dispatch({ type: 'REMOVE_ITEM_FROM_SHIPMENT_REQUEST' });
  return axios({
    method: 'delete',
    url: `/api/v2/inbound_shipment_items/${id}`
  })
    .then(() => {
      notification.success({
        message: 'REMOVE ITEM FROM SHIPMENT',
        description: 'Work Order has been deleted successfully',
        top: 65
      });

      dispatch({ type: 'REMOVE_ITEM_FROM_SHIPMENT_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'REMOVE ITEM FROM SHIPMENT',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'REMOVE_ITEM_FROM_SHIPMENT_FAILED' });
    });
};

export const openShipmentDrawer = () => (dispatch) => {
  dispatch({ type: 'OPEN_DRAWER_FOR_SHIPMENT_ITEMS' });
};

export const closeShipmentDrawer = () => (dispatch) => {
  dispatch({ type: 'CLOSE_DRAWER_FOR_SHIPMENT_ITEMS' });
};

export const setShipmentSelectedId = ({ id }) => (dispatch) => {
  dispatch({ type: 'SET_SELECTED_SHIPMENT_ID_FOR_SHIPMENT', payload: { selectedShipmentId: id } });
};

export const attachLocation = ({ id, locationId }) => (dispatch) => {
  dispatch({ type: 'ATTACH_LOCATION_FOR_SHIPMENT_REQUEST' });
  return axios({
    method: 'post',
    url: `/api/v2/inbound_shipments/${id}/add_location`,
    data: {
      shipment_location_id: locationId
    }
  })
    .then(() => {
      notification.success({
        message: 'SHIPMENT LOCATION',
        description: 'Location has been attached successfully',
        top: 65
      });

      dispatch({ type: 'ATTACH_LOCATION_FOR_SHIPMENT_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'SHIPMENT LOCATION',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'ATTACH_LOCATION_FOR_SHIPMENT_FAILED' });
    });
};

export const markAsShipped = ({ id }) => (dispatch) => {
  dispatch({ type: 'MARK_AS_SHIPPED_FOR_SHIPMENT_REQUEST' });
  return axios({
    method: 'put',
    url: `/api/v2/inbound_shipments/${id}/release_locations`
  })
    .then(() => {
      notification.success({
        message: 'SHIPMENT LOCATION',
        description: 'Shipment has been marked as shipped successfully',
        top: 65
      });

      dispatch({ type: 'MARK_AS_SHIPPED_FOR_SHIPMENT_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'SHIPMENT LOCATION',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'MARK_AS_SHIPPED_FOR_SHIPMENT_FAILED' });
    });
};


export const GetFBALabelForApi = ({ inboundShipmentId, pdfDoc }) => (dispatch) => {


  const name = `${inboundShipmentId || 'CONTENT_LABEL'}.pdf`

  const byteString = atob(pdfDoc.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);

  for (let i = 0; i < byteString.length; i += 1) {
    ia[i] = byteString.charCodeAt(i);
  }
  const blob = new Blob([ia], {
    type: 'application/pdf'
  });

  const data = new FormData();
  data.append('file', blob, name);




  dispatch({ type: 'GET_FBA_LABEL_FOR_WORKORDER_REQUEST' });
  return axios({
    method: 'post',
    url: `/api/v2/inbound_shipments/${inboundShipmentId}/print_mix_fba_labels_for_new_users`,
    responseType: 'blob',
    data
  })
    .then(({ data }) => {
      const { s3_file_link, success, message } = data || {};
      if (success) {
        axios({
          method: 'get',
          url: s3_file_link,
          headers: {
            'Content-Type': 'application/pdf',
            'Access-Control-Allow-Origin': '*'
          },
          responseType: 'blob',
        }).then(({ data }) => {
          const blob = new Blob([data], { type: 'arraybuffer' });
          const link = document.createElement('a');
          link.href = window.URL.createObjectURL(blob);
          link.setAttribute('download', `FBA_label_${stageId}.pdf`);
          link.click();

        }).catch((error) => {
          const { response } = error || {};
          const { data } = response || {};
          const { message } = data || {}

          notification.error({
            message: 'FBA LABEL',
            description: message || error.message || "Can't download Fba Labels",
            top: 65
          });
        })
        notification.success({
          message: 'GET FBA LABEL FOR',
          description: 'FBA Label found successfully',
          top: 65
        });

        dispatch({ type: 'GET_FBA_LABEL_FOR_WORKORDER_SUCCESS' });
        return { isDownloaded: true };
      } else {

        dispatch({ type: 'GET_FBA_LABEL_FOR_WORKORDER_FAILED' });
        return { isDownloaded: false };
      }
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {}

      notification.error({
        message: 'GET FBA LABEL',
        description: message || error.message || "Can't get Fba Labels",
        top: 65
      });
      dispatch({ type: 'GET_FBA_LABEL_FOR_WORKORDER_FAILED' });
      return { error };
    });
};



export const GetFBALabel = ({ inboundShipmentId }) => (dispatch) => {
  dispatch({ type: 'GET_FBA_LABEL_FOR_SHIPMENT_REQUEST' });
  return axios({
    method: 'GET',
    url: `/api/v2/inbound_shipments/${inboundShipmentId}/print_mix_fba_labels`,
    responseType: 'blob'
  })
    .then(({ data }) => {
      const blob = new Blob([data], { type: 'arraybuffer' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.setAttribute('download', `FBA_label_${inboundShipmentId}.pdf`);
      link.click();

      notification.success({
        message: 'GET FBA LABEL FOR',
        description: 'FBA Label found successfully',
        top: 65
      });

      dispatch({ type: 'GET_FBA_LABEL_FOR_SHIPMENT_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      if (data) {
        const reader = new FileReader();

        reader.onload = () => {
          let { result } = reader || {};
          result = JSON.parse(result);
          const { message, link } = result || {};

          notification.error({
            message: 'GET FBA LABEL',
            description: (
              <div>
                {message || error.message}
                {link && <a href={`${window.location.origin}${link}`} target='_blank' > Click Here</a>}
              </div>
            ),
            top: 65
          });
        };
        reader.readAsText(data);
      } else {
        notification.error({
          message: 'GET FBA LABEL',
          description: error.message,
          top: 65
        });
      }
      return dispatch({ type: 'GET_FBA_LABEL_FOR_SHIPMENT_FAILED' });
    });
};

export const showLocations = ({ availableLocationsOnly }) => (dispatch, getState) => {
  const { shipmentLocataions } = getState().shipment;
  const { filters } = shipmentLocataions || {};
  dispatch({ type: 'SHOW_ALL_LOCATIONS_FOR_SHIPMENT_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/inbound_shipments/locations',
    params: {
      available_locations_only: availableLocationsOnly,
      filters_hash: {
        filters
      }
    }
  })
    .then(({ data }) => {
      const { locations } = data || {};
      dispatch({
        type: 'SHOW_ALL_LOCATIONS_FOR_SHIPMENT_SUCCESS',
        payload: { locations }
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'SHIPMENT LOCATION',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'SHOW_ALL_LOCATIONS_FOR_SHIPMENT_FAILED' });
    });
};

export const setKeywordFilterForShipmentLocations = ({ keyword }) => (dispatch, getState) => {
  const { shipmentLocataions } = getState().shipment;
  const { filters } = shipmentLocataions || {};

  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: 'contains',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTER_FOR_SHIPMENT_LOCATIONS', payload: { filters } });
};

export const removeFromLocations = ({ id }) => (dispatch) => {
  dispatch({ type: 'REMOVE_FROM_LOCATIONS_FOR_SHIPMENT_REQUEST' });
  return axios({
    method: 'PUT',
    url: `/api/v2/inbound_shipments/${id}/un_assign_locations`
  })
    .then(() => {
      notification.success({
        message: 'REMOVE FROM LOCATION',
        description: 'Shipment has been removed from location',
        top: 65
      });

      dispatch({ type: 'REMOVE_FROM_LOCATIONS_FOR_SHIPMENT_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'SHIPMENT LOCATION',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'REMOVE_FROM_LOCATIONS_FOR_SHIPMENT_FAILED' });
    });
};

export const setUserFilterForShipmentLocations = (userId) => (dispatch, getState) => {
  const { shipmentLocataions } = getState().shipment;
  const { filters } = shipmentLocataions || {};

  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: 'contains',
        value: userId
      });
    }
  } else if (userId) {
    filters[filterIndex].value = userId;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTER_FOR_SHIPMENT_LOCATIONS', payload: { filters } });
};

export const AddNewShipmentLocation = () => (dispatch) => {
  dispatch({ type: 'CREATE_NEW_LOCATIONS_FOR_SHIPMENT_REQUEST' });
  return axios({
    method: 'POST',
    url: `/api/v2/inbound_shipments/generate_location`
  })
    .then(() => {
      notification.success({
        message: 'CREATE NEW LOCATION',
        description: 'Location has been created successfully',
        top: 65
      });

      dispatch({ type: 'CREATE_NEW_LOCATIONS_FOR_SHIPMENT_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'CREATE NEW LOCATION',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'CREATE_NEW_LOCATIONS_FOR_SHIPMENT_FAILED' });
    });
};

export const setStatusFilter = ({ status }) => (dispatch, getState) => {
  const { filters } = getState().shipment;
  const filterIndex = findIndex(filters, { field: 'shipment_status' });
  if (filterIndex === -1) {
    if (status) {
      filters.push({
        field: 'shipment_status',
        operator: 'in',
        value: status
      });
    }
  } else if (status) {
    filters[filterIndex].value = status;
  } else if (!status) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_SHIPMENT', payload: { filters } });
};

export const setFilter = ({ field, value, operator }) => (dispatch, getState) => {
  const { filters } = getState().inboundFlow;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex === -1) {
    if (value) {
      filters.push({
        field,
        operator,
        value
      });
    }
  } else if (value) {
    filters[filterIndex].value = value;
  } else if (!value) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_SHIPMENT', payload: { filters } });
};

export const syncShipments = ({ userId }) => (dispatch) => {
  dispatch({ type: 'SYNC_FOR_SHIPMENT_REQUEST' });

  return axios({
    method: 'POST',
    url: '/api/v2/inbound_shipments/sync_shipments',
    data: {
      id: userId
    }
  })
    .then(({ data }) => {
      const { message } = data || {};
      dispatch({ type: 'SYNC_FOR_SHIPMENT_SUCCESS' });

      notification.success({
        message: 'SYNC SHIPMENTS',
        description: message,
        top: 65
      });
    })
    .catch((error) => {
      const { response } = error;
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'SYNC SHIPMENTS',
        description: message || error.message,
        top: 65
      });

      return dispatch({ type: 'SYNC_FOR_SHIPMENT_FAILED' });
    });
};
