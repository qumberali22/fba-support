import axios from 'axios';
import { Tag } from 'antd';
import React from 'react';
import FileSaver from 'file-saver'
import { isEmpty, findIndex, extend } from 'lodash';
import { notification } from 'antd';

export const getStagingInventory = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().stagingInventory.pagination;
  const { filters, sortOptions } = getState().stagingInventory;
  dispatch({ type: 'GET_STAGING_INVENTORY_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/outbound_shipments/list_work_order',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: filters || [],
        sortOptions: (sortOptions || {})
      }
    }
  })
    .then(({ data }) => {
      const {
        work_orders: workOrders,
        total_records: total
      } = data;

      dispatch({
        type: 'GET_STAGING_INVENTORY_SUCCESS',
        payload: { workOrders, total }
      });
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;
      const { response } = error || {};
      const { data } = response || {};
      if (!(isEmpty(data)) && (data.message)) {
        notification.error({
          message: 'GET STAGING INVENTORY',
          description: data.message,
          top: 65
        });
        return dispatch({ type: 'GET_STAGING_INVENTORY_FAILED' });
      }
      notification.error({
        message: 'GET STAGING INVENTORY',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'GET_STAGING_INVENTORY_FAILED' });
    });
};

export const setStageableType = (stageableType) => (dispatch, getState) => {
  const { filters } = getState().stagingInventory;
  const filterIndex = findIndex(filters, { field: 'workable_type' });
  if (filterIndex === -1) {
    if (stageableType) {
      filters.push({
        field: 'workable_type',
        operator: '=',
        value: stageableType
      });
    }
  } else if (stageableType) {
    filters[filterIndex].value = stageableType;
  } else if (!stageableType) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_STAGING_INVENTORY', payload: { filters } });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_STAGING_INVENTORY', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_STAGING_INVENTORY', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_STAGING_INVENTORY', payload: { sortOptions } });
};

export const getUsersForFilter = () => (dispatch) => {
  dispatch({ type: 'GET_FILTER_USERS_FOR_WORK_ORDER_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/outbound_shipments/users'
  })
    .then(({ data }) => dispatch({ type: 'GET_FILTER_USERS_FOR_WORK_ORDER_SUCCESS', payload: data }))
    .catch((error) => {
      notification.error({
        message: 'GET USERS FOR WORK ORDER',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'GET_FILTER_USERS_FOR_WORK_ORDER_FAILED' });
    });
};

export const setUserFilter = ({ id }) => (dispatch, getState) => {
  const { filters } = getState().stagingInventory;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (id) {
      filters.push({
        field: 'user_id',
        operator: '=',
        value: id
      });
    }
  } else if (id) {
    filters[filterIndex].value = id;
  } else if (!id) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_STAGING_INVENTORY', payload: { filters } });
};

export const setKeywordFilter = ({ keyword }) => (dispatch, getState) => {
  const { filters } = getState().stagingInventory;
  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: '=',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else if (!keyword) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_STAGING_INVENTORY', payload: { filters } });
};

export const getShipmentsForWorkOrder = ({ stageId }) => (dispatch, getState) => {
  const { pageNumber } = getState().stagingInventory.addToShipment.pagination;
  const { filters } = getState().stagingInventory.addToShipment;
  dispatch({ type: 'GET_SHIPMENTS_FOR_WORK_ORDER_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/inbound_shipments/working_shipments',
    params: {
      stage_id: stageId,
      filters_hash: {
        filters
      },
      per_page: 100,
      page_num: pageNumber
    }
  })
    .then(({ data }) => {
      const {
        inbound_shipments: shipments,
        total_records: total
      } = data;

      dispatch({
        type: 'GET_SHIPMENTS_FOR_WORK_ORDER_SUCCESS',
        payload: { shipments, total }
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      if (!(isEmpty(data)) && (data.message)) {
        notification.error({
          message: 'GET INBOUND SHIPMENT',
          description: data.message,
          top: 65
        });
        return dispatch({ type: 'GET_SHIPMENTS_FOR_WORK_ORDER_FAILED' });
      }
      notification.error({
        message: 'GET INBOUND SHIPMENT',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'GET_SHIPMENTS_FOR_WORK_ORDER_FAILED' });
    });
};

export const setBoxFilter = ({ isLooseBox }) => (dispatch, getState) => {
  const { filters } = getState().stagingInventory;
  const filterIndex = findIndex(filters, { field: 'loose_box' });
  if (filterIndex === -1) {
    if (isLooseBox !== null) {
      filters.push({
        field: 'loose_box',
        operator: '=',
        value: (isLooseBox === 'true')
      });
    }
  } else if (isLooseBox === 'true' || isLooseBox === 'false') {
    filters[filterIndex].value = (isLooseBox === 'true');
  } else if (!isLooseBox) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_STAGING_INVENTORY', payload: { filters } });
};

export const addToExistingShipment = ({ stageId, shipmentId }) => (dispatch) => {
  dispatch({ type: 'ADD_TO_EXISTING_SHIPMENT_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/inbound_shipments/add_item_into_shipment',
    data: {
      stage_id: stageId,
      shipment_id: shipmentId
    }
  })
    .then(() => {
      notification.success({
        message: 'ADD TO EXISTING SHIPMENT',
        description: 'Item has been added to existing shipment',
        top: 65
      });

      dispatch({ type: 'ADD_TO_EXISTING_SHIPMENT_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'ADD TO EXISTING SHIPMENT',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'ADD_TO_EXISTING_SHIPMENT_FAILED' });
    });
};

export const makeAddedToExistingShipmentFalse = () => (dispatch) => {
  dispatch({ type: 'Make_ADDED_TO_EXISTING_SHIPMENT_FALSE' });
};

export const getWarehouses = ({ companyId }) => (dispatch) => {
  dispatch({ type: 'GET_WAREHOUSES_FOR_NEW_SHIPMENT_REQUEST' });
  return axios({
    method: 'get',
    url: `/api/v2/addresses/${companyId}/company_addresses`
  })
    .then(({ data }) => {
      let { addresses: warehouses } = data || {};

      warehouses = warehouses.filter(({ addressable_id }) => (addressable_id === companyId));

      dispatch({
        type: 'GET_WAREHOUSES_FOR_NEW_SHIPMENT_SUCCESS',
        payload: { warehouses }
      });
    })
    .catch((error) => {
      notification.error({
        message: 'GET WAREHOUSES FOR NEW SHIPMENT',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'GET_WAREHOUSES_FOR_NEW_SHIPMENT_FAILED' });
    });
};

export const createPlan = ({
  stageId,
  qty,
  warehouseId,
  isCasePack
}) => (dispatch) => {
  dispatch({ type: 'CREATE_PLAN_FOR_NEW_SHIPMENT_REQUEST' });
  return axios({
    method: 'post',
    url: `/api/v2/outbound_shipments/${stageId}/create_ship_plan`,
    data: {
      warehouse_id: warehouseId,
      quantity: qty,
      are_cases_required: isCasePack
    }
  })
    .then(() => {
      dispatch({ type: 'CREATE_PLAN_FOR_NEW_SHIPMENT_SUCCESS' });

      notification.success({
        message: 'CREATE PLAN FOR NEW SHIPMENT',
        description: 'Plan has been created successfully',
        top: 65
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};

      if (data) {
        notification.error({
          message: 'CREATE PLAN FOR NEW SHIPMENT',
          description: data.message,
          top: 65
        });

        return dispatch({ type: 'CREATE_PLAN_FOR_NEW_SHIPMENT_FAILED' });
      }

      notification.error({
        message: 'CREATE PLAN FOR NEW SHIPMENT',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'CREATE_PLAN_FOR_NEW_SHIPMENT_FAILED' });
    });
};

export const setCreatePlanFalse = () => (dispatch) => dispatch({ type: 'SET_CREATE_PLAN_FOR_NEW_SHIPMENT_FALSE' });

export const getShipmentPlans = ({ stageId }) => (dispatch) => {
  dispatch({ type: 'GET_PLAN_FOR_NEW_SHIPMENT_REQUEST' });
  return axios({
    method: 'get',
    url: `/api/v2/outbound_shipments/${stageId}/get_ship_plan_from_stage`
  })
    .then(({ data }) => {
      const { shipplans: plans } = data || {};
      dispatch({
        type: 'GET_PLAN_FOR_NEW_SHIPMENT_SUCCESS',
        payload: { plans }
      });
    })
    .catch((error) =>
      // notification.error({
      //   message: 'GET PLAN FOR NEW SHIPMENT SUCCESS',
      //   description: error.message,
      //   top: 65
      // });
      dispatch({ type: 'GET_PLAN_FOR_NEW_SHIPMENT_FAILED' }));
};

export const choosePlan = ({ stageId, isCasePack, transportContent }) => (dispatch) => {
  dispatch({ type: 'CHOOSE_PLAN_FOR_NEW_SHIPMENT_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/inbound_shipments/create_from_plan',
    data: {
      stage_id: stageId,
      are_cases_required: isCasePack,
      tranport_content_tmp: transportContent
    }
  })
    .then(({ data }) => {
      const { work_orders: workOrders } = data || {};

      notification.success({
        message: 'NEW SHIPMENT',
        description: 'Shipment has been created successfully',
        top: 65
      });

      return dispatch({
        type: 'CHOOSE_PLAN_FOR_NEW_SHIPMENT_SUCCESS',
        payload: { workOrders }
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message, work_orders = [] } = data || {};

      const { message: shipmentMessage } = work_orders.find(({ status }) => !status) || {};

      if (shipmentMessage && shipmentMessage.includes('Please provide the same PrepInstruction')) {
        notification.warning({
          message: 'CHOOSE PLAN FOR NEW SHIPMENT',
          description: `Previous plan wasn't created with correct prep instructions. Please create again.`,
          top: 65
        });

        return dispatch({
          type: 'CHOOSE_PLAN_FOR_NEW_SHIPMENT_FAILED',
          payload: { goToBackStep: true }
        });
      }

      notification.error({
        message: 'CHOOSE PLAN FOR NEW SHIPMENT',
        description: shipmentMessage || message || error.message,
        top: 65
      });

      return dispatch({ type: 'CHOOSE_PLAN_FOR_NEW_SHIPMENT_FAILED' });
    });
};

export const setChoosePlanFalse = () => (dispatch) => dispatch({ type: 'SET_CHOOSE_PLAN_FOR_NEW_SHIPMENT_FALSE' });

export const resetPlans = () => (dispatch) => dispatch({ type: 'REST_PLAN_FOR_NEW_SHIPMENT' });

export const updateQty = ({ stageId, shipmentItemsId, qty }) => (dispatch) => {
  dispatch({ type: 'UPDATE_QTY_FOR_NEW_SHIPMENT_REQUEST' });
  return axios({
    method: 'put',
    url: '/api/v2/inbound_shipments/update_shipment_item',
    data: {
      shipment_item_id: shipmentItemsId,
      stage_id: stageId,
      quantity: qty
    }
  })
    .then(({ data }) => {
      const { work_orders = [] } = data || {};

      const workOrders = [];
      work_orders.forEach((work_order) => workOrders.push({ work_order }));

      dispatch({
        type: 'UPDATE_QTY_FOR_NEW_SHIPMENT_SUCCESS',
        payload: { workOrders }
      });

      notification.success({
        message: 'UPDATE QUANTITY FOR NEW SHIPMENT',
        description: 'Plan has been created successfully',
        top: 65
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};

      if (data) {
        notification.error({
          message: 'UPDATE QUANTITY FOR NEW SHIPMENT',
          description: data.message,
          top: 65
        });

        return dispatch({ type: 'UPDATE_QTY_FOR_NEW_SHIPMENT_FAILED' });
      }

      notification.error({
        message: 'UPDATE QUANTITY FOR NEW SHIPMENT',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'UPDATE_QTY_FOR_NEW_SHIPMENT_FAILED' });
    });
};

export const setPoFilter = ({ id }) => (dispatch, getState) => {
  const { filters } = getState().stagingInventory;
  const filterIndex = findIndex(filters, { field: 'workable_id' });
  if (filterIndex === -1) {
    if (id) {
      filters.push({
        field: 'workable_id',
        operator: '=',
        value: id
      });
    }
  } else if (id) {
    filters[filterIndex].value = id;
  } else if (!id) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_STAGING_INVENTORY', payload: { filters } });
};

export const setCasePackFilter = ({ isCasePack }) => (dispatch, getState) => {
  const { filters } = getState().stagingInventory.addToShipment;

  const filterIndex = findIndex(filters, { field: 'are_cases_required' });
  filters[filterIndex].value = isCasePack;

  dispatch({ type: 'SET_FILTERS_ADD_TO_EXISTING_SHIPMENT', payload: { filters } });
};

export const saveCompanyAddress = ({
  companyId,
  title,
  city,
  addressTwo,
  addressOne,
  zipCode,
  stateProvince,
  country
}) => (dispatch) => {
  dispatch({ type: 'SAVE_COMPANY_ADDRESSES_STAGING_INVENTORY_REQUEST' });
  const address = {
    title,
    address_line_1: addressOne,
    address_line_2: addressTwo,
    city,
    zipcode: zipCode,
    state_or_province: stateProvince,
    country
  };
  return axios({
    method: 'post',
    url: '/api/v2/addresses/create_company_address',
    params: {
      id: companyId,
      address
    }
  }).then(({ data }) => {
    const { status, messages, message } = data;
    if (status === 200) {
      notification.success({
        message: 'SAVE COMPANY ADDRESSES',
        description: message,
        top: 65
      });
      return dispatch({ type: 'SAVE_COMPANY_ADDRESSES_STAGING_INVENTORY_SUCCESS' });
    }

    let description = message;
    if (messages && messages.length) {
      description = messages.toString();
    }

    notification.warning({
      message: 'SAVE COMPANY ADDRESSES',
      description,
      top: 65
    });
    return dispatch({ type: 'SAVE_COMPANY_ADDRESSES_STAGING_INVENTORY_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'SAVE COMPANY ADDRESSES',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'SAVE_COMPANY_ADDRESSES_STAGING_INVENTORY_FAILED' });
  });
};

export const resetWorkOrder = ({ stageId }) => (dispatch) => {
  dispatch({ type: 'RESET_WORKORDER_REQUEST' });
  return axios({
    method: 'get',
    url: `/api/v2/outbound_shipments/${stageId}/reset_work_order`
  })
    .then(() => dispatch({ type: 'RESET_WORKORDER_SUCCESS' }))
    .catch((error) => {
      notification.error({
        message: 'RESET WORK ORDER',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'RESET_WORKORDER_FAILED' });
    });
};

export const setKeywordFilterForWorkingShipment = ({ keyword }) => (dispatch, getState) => {
  const { addToShipment } = getState().stagingInventory;
  const { filters } = addToShipment || {};
  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: '=',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else if (!keyword) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_ADD_TO_EXISTING_SHIPMENT', payload: { filters } });
};

export const deleteWorkOrder = ({ id }) => (dispatch) => {
  dispatch({ type: 'DELETE_WORKORDER_REQUEST' });
  return axios({
    method: 'delete',
    url: `/api/v2/outbound_shipments/${id}`
  })
    .then(() => {
      notification.success({
        message: 'DELETE WORK ORDER',
        description: 'Work Order has been deleted successfully',
        top: 65
      });

      dispatch({ type: 'DELETE_WORKORDER_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'DELETE WORK ORDER',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'DELETE_WORKORDER_FAILED' });
    });
};

export const openAddToShipmentModal = () => (dispatch) => {
  dispatch({ type: 'OPEN_MODAL_ADD_TO_SHIPMENT' });
};

export const closeAddToShipmentModal = () => (dispatch) => {
  dispatch({ type: 'CLOSE_MODAL_ADD_TO_SHIPMENT' });
};

export const setSelectedValuesForAddToShipment = ({
  selectedWorkOrder,
  isCasePack
}) => (dispatch) => {
  dispatch({
    type: 'SET_SELECTED_VALUES_ON_ADD_TO_SHIPMENT',
    payload: { selectedWorkOrder, isCasePack }
  });
};

export const setUserFilterForWorkOrderFromReceiving = ({ user }) => (dispatch, getState) => {
  const { id: userId } = user || {};
  const { users = [], filters } = getState().stagingInventory;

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

  dispatch({ type: 'SET_FILTERS_STAGING_INVENTORY', payload: { filters, users } });
};


export const GetFBALabel = ({ stageId, noOfLabels }) => (dispatch) => {
  dispatch({ type: 'GET_FBA_LABEL_FOR_WORKORDER_REQUEST' });
  return axios({
    method: 'GET',
    url: `/api/v2/outbound_shipments/${stageId}/print_fba_labels`,
    params: {
      labels_to_print: noOfLabels
    },
    responseType: 'blob'
  })
    .then(({ data }) => {
      const blob = new Blob([data], { type: 'arraybuffer' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.setAttribute('download', `FBA_label_${stageId}.pdf`);
      link.click();

      notification.success({
        message: 'GET FBA LABEL FOR',
        description: 'FBA Label found successfully',
        top: 65
      });

      dispatch({ type: 'GET_FBA_LABEL_FOR_WORKORDER_SUCCESS' });
      return { isDownloaded: true };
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
                {link && <a href={`${window.location.origin}${link}`} target='_blank'> Click Here</a>}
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
      dispatch({ type: 'GET_FBA_LABEL_FOR_WORKORDER_FAILED' });
      return { error };
    });
};


export const GetFBALabelForApi = ({ stageId, noOfLabels, pdfDoc, shipmentId }) => (dispatch) => {


  const name = `${shipmentId || 'CONTENT_LABEL'}.pdf`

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
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    url: `/api/v2/outbound_shipments/${stageId}/print_fba_labels_for_new_users`,
    params: {
      labels_to_print: noOfLabels
    },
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

      }
      notification.success({
        message: 'GET FBA LABEL FOR',
        description: 'FBA Label found successfully',
        top: 65
      });

      dispatch({ type: 'GET_FBA_LABEL_FOR_WORKORDER_SUCCESS' });
      return { isDownloaded: true };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {}
      // if (data) {
      //   const reader = new FileReader();

      //   reader.onload = () => {
      //     let { result } = reader || {};
      //     result = JSON.parse(result);
      //     const { message, link } = result || {};

      //     notification.error({
      //       message: 'GET FBA LABEL',
      //       description: (
      //         <div>
      //           {message || error.message}
      //           {link && <a href={`${window.location.origin}${link}`} target='_blank'> Click Here</a>}
      //         </div>
      //       ),
      //       top: 65
      //     });
      //   };
      //   reader.readAsText(data);
      // } else {
      notification.error({
        message: 'GET FBA LABEL',
        description: message || error.message || "Can't get Fba Labels",
        top: 65
      });
      // }
      dispatch({ type: 'GET_FBA_LABEL_FOR_WORKORDER_FAILED' });
      return { error };
    });
};

export const setGatedFilter = ({ type }) => (dispatch, getState) => {
  const { filters } = getState().stagingInventory;
  const filterIndex = findIndex(filters, { field: 'pending_gated' });
  if (filterIndex === -1) {
    if (type) {
      filters.push({
        field: 'pending_gated',
        operator: '=',
        value: type
      });
    }
  } else if (type) {
    filters[filterIndex].value = type;
  } else if (!type) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_STAGING_INVENTORY', payload: { filters } });
};

export const removeFromBelt = ({ id, location }) => (dispatch) => {
  dispatch({ type: 'REMOVE_WORKORDER_FROM_BELT_REQUEST' });
  return axios({
    method: 'PUT',
    url: `/api/v2/outbound_shipments/${id}/remove_from_belt`
  })
    .then(() => {
      notification.success({
        message: 'REMOVE FROM BELT',
        description: (
          <div>
            Please Place This Box in Location
            {
              location
                ? <Tag color="red" style={{ marginLeft: '5px' }}><b>{location}</b></Tag>
                : ' N/A'
            }
          </div>
        ),
        top: 65,
        duration: 0
      });

      dispatch({ type: 'REMOVE_WORKORDER_FROM_BELT_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'REMOVE FROM BELT',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'REMOVE_WORKORDER_FROM_BELT_FAILED' });
    });
};

export const submitGatedPitcure = ({ id, imageUrls }) => (dispatch) => {
  dispatch({ type: 'UPLOAD_IMAGE_FOR_GATED_ITEMS_REQUEST' });
  return axios({
    method: 'PUT',
    url: `/api/v2/outbound_shipments/${id}`,
    data: {
      outbound_shipment: JSON.stringify({
        images_attributes: imageUrls
      })
    }
  })
    .then(() => {
      notification.success({
        message: 'UPLOAD PICTURES',
        description: 'Pictures have been uploaded succeessfully.',
        top: 65
      });

      dispatch({ type: 'UPLOAD_IMAGE_FOR_GATED_ITEMS_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'UPLOAD PICTURES',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'UPLOAD_IMAGE_FOR_GATED_ITEMS_FAILED' });
    });
};

export const checkSKU = ({ id }) => (dispatch) => {
  dispatch({ type: 'CHECK_SKU_FOR_GATED_ITEMS_REQUEST' });
  return axios({
    method: 'GET',
    url: `/api/v2/outbound_shipments/${id}/check_sku`
  })
    .then(({ data }) => {
      const { work_order, message } = data || {};
      notification.success({
        message: 'Recheck SKU',
        description: message,
        top: 65
      });

      dispatch({ type: 'CHECK_SKU_FOR_GATED_ITEMS_SUCCESS' });

      return { workOrder: work_order };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'Recheck SKU',
        description: message || error.message,
        top: 65
      });
      return dispatch({ type: 'CHECK_SKU_FOR_GATED_ITEMS_FAILED' });
    });
}

export const setScanFilter = ({ shipmentId, fnskus }) => (dispatch, getState) => {
  const { filters } = getState().stagingInventory;
  let filterIndex = findIndex(filters, { field: 'shipment_id' });
  if (filterIndex === -1) {
    if (shipmentId) {
      filters.push({
        field: 'shipment_id',
        operator: '=',
        value: shipmentId
      });
    }
  } else if (shipmentId) {
    filters[filterIndex].value = shipmentId;
  } else if (!shipmentId) {
    filters.splice(filterIndex, 1);
  }

  filterIndex = findIndex(filters, { field: 'fnsku' });
  if (filterIndex === -1) {
    if (fnskus && fnskus.length) {
      filters.push({
        field: 'fnsku',
        operator: 'InList',
        value: fnskus
      });
    }
  } else if (fnskus && fnskus.length) {
    filters[filterIndex].value = fnskus;
  } else if (!fnskus || !fnskus.length) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_STAGING_INVENTORY', payload: { filters } });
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

  dispatch({ type: 'SET_FILTERS_STAGING_INVENTORY', payload: { filters } });
};

export const getLocations = ({ userId }) => (dispatch) => {
  dispatch({ type: 'GET_LOCATIONS_BY_USER_FOR_WORK_ORDER_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/locations/get',
    params: {
      user_id: userId
    }
  })
    .then(({ data }) => {
      dispatch({
        type: 'GET_LOCATIONS_BY_USER_FOR_WORK_ORDER_SUCCESS',
        payload: data
      });
      return { locations: data };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET LOCATIONS',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_LOCATIONS_BY_USER_FOR_WORK_ORDER_FAILED' });
    });
};


export const saveNewLocation = ({ row, pallet, userId }) => (dispatch) => {
  dispatch({ type: 'SAVE_NEW_INTERNAL_LOCATION_FOR_WORK_ORDER_REQUEST' });

  return axios({
    method: 'POST',
    url: '/api/v2/locations',
    params: {
      location: {
        pallet,
        row,
        user_id: userId
      }
    }
  })
    .then(({ data }) => {
      notification.success({
        message: 'SAVE NEW LOCATION',
        description: 'New location has been added successfully',
        top: 65
      });
      dispatch({ type: 'SAVE_NEW_INTERNAL_LOCATION_FOR_WORK_ORDER_SUCCESS' });
      return { isAdded: true };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'SAVE NEW LOCATION',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'SAVE_NEW_INTERNAL_LOCATION_FOR_WORK_ORDER_FAILED' });
      return { error };
    });
};



export const putToStorage = ({ location_id, id }) => (dispatch) => {
  dispatch({ type: 'PUT_TO_STORAGE_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/outbound_shipments/${id}/put_to_storage`,
    params: {
      location_id: location_id
    }
  }).then(({ data }) => {

    notification.success({
      message: 'PUT TO STORAGE SUCCEED',
      description: data.message,
      top: 65
    });
    dispatch({ type: 'PUT_TO_STORAGE_SUCCESS' });
    return { work_order: data.work_order }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'PUT TO STORAGE FAILED',
      description: message || error.message,
      top: 65
    })

    dispatch({ type: 'PUT_TO_STORAGE_FAILED' })
    return { error };
  })
}

export const getWorkOrdersData = () => (dispatch) => {

  dispatch({ type: 'WORK_ORDER_DOWNLOAD_DATA_REQUEST' })

  return axios({
    method: 'get',
    url: `/api/v2/outbound_shipments/pending_work_orders_of_items`
  }).then(({ data }) => {

    const { success, work_orders, message } = data || {};
    if (success) {
      return dispatch({ type: 'WORK_ORDER_DOWNLOAD_DATA_SUCCESS', payload: { work_orders } })
    } else {
      notification.error({
        message: 'GET WORK ORDERS',
        description: message || 'Failed to fetch Work Orders',
        top: 65
      });

      return dispatch({ type: 'WORK_ORDER_DOWNLOAD_DATA_FAILED' })
    }
  }).catch((error) => {

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GET WORK ORDERS',
      description: message || error.message || 'Failed to fetch Work Orders',
      top: 65
    });

    return dispatch({ type: 'WORK_ORDER_DOWNLOAD_DATA_FAILED' })
  })
}