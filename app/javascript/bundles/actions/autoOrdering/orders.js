import axios from 'axios';
import { notification } from 'antd';
import { findIndex } from "lodash";
import { ORDER_ITEM_STATES, SERVICES_IDS } from '../../constants/aoStatus';
export const getOrders = () => (dispatch, getState) => {
  const { currentUser: { authToken }, orders: { pagination, filters } } = getState();
  dispatch({ type: 'FETCHING_ORDERS_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/all/?pagenum=${pagination.page_num}&perpage=${pagination.per_page}`,
    params: { filters: JSON.stringify( filters || [] )},
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: orders, count: total, counts } = data || {};
      return dispatch({ type: 'FETCHING_ORDERS_SUCCESS', payload: { orders, total, counts } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Suppliers FAILED',
      description: error.message || 'Fetching Suppliers Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_ORDERS_FAILED' });
    return { error };
  })
}

export const getStats = (dates) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'FETCHING_STATS_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/stats`,
    params: { dates: JSON.stringify(dates || {}) },
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { stats: dataStats } = data || {};
      const stats = [
        {name: "Total Orders", value: dataStats.total},
        {name: "New Orders", value: dataStats.new},
        {name: "Verify Match", value: dataStats.verifyMatch},
        {name: "Retryable", value: dataStats.inQueue},
        {name: "Fulfilled", value: dataStats.processed},
        {name: "Shipped", value: dataStats.shipped},
        {name: "Cancelled", value: dataStats.cancelled},
        {name: "Refunded", value: dataStats.refunded},
        {name: "Errors", value: dataStats.issue}
      ]
      return dispatch({ type: 'FETCHING_STATS_SUCCESS', payload: { stats } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Suppliers FAILED',
      description: error.message || 'Fetching Suppliers Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_STATS_FAILED' });
    return { error };
  })
}

export const markCompleted = (data) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'ORDER_COMPLETE_REQUEST' })
  return axios({
    method: 'POST',
    data: data,
    url: `${process.env.AO_API_URL}/order/mark-completed`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'ORDER_COMPLETE_SUCCESS' });
    }
  }).catch((error) => {
    notification.error({
      message: 'Mark completed FAILED',
      description: error.message || 'Mark completed Failed',
      top: 65
    });
    dispatch({ type: 'ORDER_COMPLETE_FAILED' });
    return { error };
  })
}

export const getOrderItemInfo = (id) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'FETCHING_ORDER_ITEM_INFO_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/item/info/${id}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { info } = data || {};
      return dispatch({ type: 'FETCHING_ORDER_ITEM_INFO_SUCCESS', payload: { infoData: info } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Suppliers FAILED',
      description: error.message || 'Fetching Suppliers Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_ORDER_ITEM_INFO_FAILED' });
    return { error };
  })
}

export const getTrackingInfo = (id) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'FETCHING_TRACKING_INFO_REQUEST' })
  return axios({
    method: 'POST',
    data: { orderId: id},
    url: `${process.env.AO_API_URL}/order/get-tracking-info`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { data: infoData } = data || {};
      return dispatch({ type: 'FETCHING_TRACKING_INFO_SUCCESS', payload: { trackingInfoData: infoData } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Tracking Info FAILED',
      description: error.message || 'Fetching Tracking Info Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_TRACKING_INFO_FAILED' });
    return { error };
  })
}
export const getOrderAddress = (id) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'FETCHING_ORDER_ADDRESS_REQUEST' })
  return axios({
    method: 'POST',
    data: { orderItemId: id },
    url: `${process.env.AO_API_URL}/order/get-order-address`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { data: infoData } = data || {};
      return dispatch({ type: 'FETCHING_ORDER_ADDRESS_SUCCESS', payload: { orderAddressData: infoData } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Order Address FAILED',
      description: error.message || 'View Order Address Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_ORDER_ADDRESS_FAILED' });
    return { error };
  })
}

export const verifyMatch = (activeMatchId, sourceType) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'VERIFY_MATCH_REQUEST' })
  return axios({
    method: 'POST',
    data: { id: activeMatchId, sourceType },
    url: `${process.env.AO_API_URL}/order/item/verify-match`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'VERIFY_MATCH_SUCCESS' });
    }
  }).catch((error) => {
    notification.error({
      message: 'Verify Match FAILED',
      description: error.message || 'Verify Match Failed',
      top: 65
    });
    dispatch({ type: 'VERIFY_MATCH_FAILED' });
    return { error };
  })
}


export const exportOrders = (processingDate) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  const params = {
    processingDate: JSON.stringify(processingDate)
  }
  const getQueryString = (p) => {
    const esc = encodeURIComponent;
    return Object.keys(p)
      .map(k => `${esc(k)}=${esc(params[k])}`)
      .join('&');
  };
  fetch(
    `${process.env.AO_API_URL}/order/export-orders?${getQueryString(params)}`, {
      headers:{ 'Authorization': `Bearer ${authToken}` }
    }).then((response) => response.blob())
    .then((blob) => {
      var _url = window.URL.createObjectURL(blob);
      var fileLink = document.createElement('a');
      fileLink.href = _url;
      fileLink.download = 'orders.csv';
      fileLink.click();
  }).catch((err) => {
    console.log(err);
  });
}

export const setPageNum = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PAGE_NO', payload: { page_num } })
}

export const addToFilters = ({field, operator, value}) => (dispatch, getState) => {
  const { filters } = getState().orders;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex === -1) {
    if (field) {
      filters.push({ field, operator, value });
    }
  } else if (field) {
    filters[filterIndex].value = value;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'ADD_TO_FILTERS', payload: { filters } })
}

export const resetFilters = () => (dispatch) => {
  dispatch({ type: 'RESET_ORDERS_FILTERS', payload: { filters: [] } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_PER_PAGE', payload: { per_page } })
}

export const updateOrderItem = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATING_ORDERS_REQUEST' });
  return axios({
    method: 'PATCH',
    data: reqData,
    url: `${process.env.AO_API_URL}/order/update-order-item`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      notification.success({
        message: 'Updating Order',
        description: 'Successfully Updated Order',
        top: 65
      });
      return dispatch({ type: 'UPDATING_ORDERS_SUCCESS' });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'Updating Order FAILED',
      description: message || 'Updating Order Failed',
      top: 65
    });
    dispatch({ type: 'UPDATING_ORDERS_FAILED' });
    return { error };
  });
};

export const updateOrder = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATING_ORDERS_REQUEST' });
  return axios({
    method: 'PATCH',
    data: reqData,
    url: `${process.env.AO_API_URL}/order/update-order`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { success } = data;
      return dispatch({ type: 'UPDATING_ORDERS_SUCCESS', payload: success });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message, success} = data || {};
    dispatch({ type: 'UPDATING_ORDERS_FAILED' });
    return { payload: { message, success } };
  });
};

export const fetchDimensions = (sku, userId) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'FETCHING_DIMENSIONS_REQUEST' });
  return axios({
    method: 'POST',
    data: { sku, userId },
    url: `${process.env.AO_API_URL}/order/get-dimensions`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { dimensions } = data;
      return dispatch({ type: 'FETCHING_DIMENSIONS_SUCCESS', payload: {dimensions, success: true} });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message, success} = data || {};
    notification.error({
      message: 'Fetching Dimensions FAILED',
      description: message || 'Fetching Dimensions Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_DIMENSIONS_FAILED' });
    return { payload: { message, success } };
  });
};

export const fetchShippingRates = (data) => (dispatch, getState) => {
  const { currentUser: { authToken, id } } = getState();
  dispatch({ type: 'FETCHING_SHIPPING_RATE_REQUEST' });
  const { postalCode: warehousePostalCode } = data?.order?.warehouse;
  const {
    postalCode: toPostalCode,
    address1: toAddress1,
    address2: toAddress2,
    city: toCity,
    name: toName,
    phone: toPhoneNo,
    state: toState
  } = data?.order?.sourceOrderAddress;
  const { item_height, item_length, item_weight, item_width, weight_unit } = data;
  const weight = weight_unit === 'oz' ? item_weight * 28.3495 : item_weight * 453.592;
  const reqData = {
    weight: weight === 0 ? 1 : weight,
    dimensions: {
      length: item_length * 25.4,
      width: item_width * 25.4,
      height: item_height * 25.4
    },
    fromPostalCode: warehousePostalCode,
    toPostalCode,
    toName,
    toAddress1,
    toAddress2,
    toCity,
    toState,
    toPhoneNo
  };
  axios({
    method: 'POST',
    url: '/api/v2/affiliates/manager',
    data: {
      emails: [data.email]
    }
  }).then(({ data: { data: resData } }) => {
    const affiliateData = resData?.find(item => item.email == data.email);
    return axios({
      method: 'POST',
      data: {...reqData, affiliateId: affiliateData?.affiliate_manager},
      url: `${process.env.SHIPPING_CALCULATOR_API_URL}/shipments/get-shipping-rates`,
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    }).then(({ data }) => {
      if (data) {
        const { rateDetails } = data;
        return dispatch({ type: 'FETCHING_SHIPPING_RATE_SUCCESS', payload: rateDetails });
      }
    }).catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message, success} = data || {};
      notification.error({
        message: 'Fetching Shipping Rates FAILED',
        description: message || 'Fetching Shipping Rates Failed',
        top: 65
      });
      dispatch({ type: 'FETCHING_SHIPPING_RATE_FAILED' });
      return { payload: { message, success } };
    });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message, success} = data || {};
    notification.error({
      message: 'Fetching Shipping Rates FAILED',
      description: message || 'Fetching Shipping Rates Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_SHIPPING_RATE_FAILED' });
    return { payload: { message, success } };
  });
};

export const clearShippingRates = () => (dispatch) => {
  dispatch({ type: 'CLEAR_SHIPPING_RATES' });
};

export const generateLabel = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'GENERATING_LABEL_REQUEST' });
  const { id: orderItemId, orderItems, carrier, serviceType, shippingPartner, selectedDate, item_height, item_length, item_weight, item_width, weight_unit, sku, marketplaceSource } = reqData;
  const { id, marketplaceOrderId } = reqData?.order;
  const skus = [sku]
  const orderItemIds = [orderItemId]
  const finalWeight = weight_unit === 'oz' ? item_weight : item_weight * 16;
  const {
    name: warehouseName,
    address1: warehouseAddress1,
    address2: warehouseAddress2,
    city: warehouseCity,
    state: warehouseState,
    postalCode: warehousePostalCode,
    country: warehouseCountry,
    phoneNo: warehousePhoneNo
  } = reqData?.order?.warehouse;
  let nameData = warehouseName.split(" ");
  let warehouseLastName = nameData[nameData.length - 1];
  let warehouseFirstName = warehouseName.replace(` ${warehouseLastName}`, "");
  let {
    name: sourceName,
    address1: sourceAddress1,
    address2: sourceAddress2,
    addressType: sourceAddressType,
    phoneNo: sourcePhoneNo,
    city: sourceCity,
    state: sourceState,
    postalCode: sourcePostalCode,
    country: sourceCountry
  } = reqData?.order?.sourceOrderAddress;
  if (sourceName.length >= 59) {
    sourceName = sourceName.substr(0,59);
  }
  let requestData = {};
  if (shippingPartner === 'shipstation' && ['fedex', 'ups', 'stamps_com', 'ups_walleted'].includes(carrier)) {
    requestData = {
      orderId: marketplaceOrderId,
      sellerSkus: skus,
      orderItemsIds: orderItemIds,
      marketplaceSource,
      carrierCode: carrier,
      serviceCode: serviceType,
      shippingPartner,
      packageCode: 'package',
      confirmation: 'delivery',
      shipDate: selectedDate,
      weight: {
        value: finalWeight === 0 ? 1 : finalWeight,
        units: 'ounces'
      },
      dimensions: {
        units: 'inches',
        length: item_length === 0 ? 1 : item_length,
        width: item_width === 0 ? 1 : item_width,
        height: item_height === 0 ? 1 : item_height,
      },
      shipFrom: {
        name: warehouseName,
        company: null,
        street1: warehouseAddress1,
        street2: warehouseAddress2,
        street3: null,
        city: warehouseCity,
        state: warehouseState,
        postalCode: warehousePostalCode,
        country: 'US',
        phone: warehousePhoneNo,
        residential: false
      },
      shipTo: {
        name: sourceName,
        company: null,
        street1: sourceAddress1,
        street2: sourceAddress2,
        street3: null,
        city: sourceCity,
        state: sourceState,
        postalCode: sourcePostalCode,
        country: 'US',
        phone: sourcePhoneNo,
        residential: sourceAddressType === 'RESIDENTIAL' ? true : false
      },
      insuranceOptions: null,
      internationalOptions: null,
      advancedOptions: null,
      testLabel: false
    };
  } else if (shippingPartner === 'essentialhub' && ['fed_ex', 'usps'].includes(carrier)) {
    requestData = {
      orderId: marketplaceOrderId,
      sellerSkus: skus,
      orderItemsIds: orderItemIds,
      marketplaceSource,
      carrierCode: carrier,
      shippingPartner,
      shipment: {
        to_location: {
          first_name: sourceName,
          address1: sourceAddress1,
          address2: sourceAddress2,
          city: sourceCity,
          state: sourceState,
          country: 'US',
          postal_code: sourcePostalCode,
          phone: sourcePhoneNo
        },
        from_location: {
          company: null,
          first_name: warehouseFirstName,
          last_name: warehouseLastName,
          address1: warehouseAddress1,
          address2: warehouseAddress2,
          city: warehouseCity,
          state: warehouseState,
          country: 'US',
          postal_code: warehousePostalCode,
          phone: warehousePhoneNo
        },
        parcels: [
          {
            length: item_length === 0 ? 1 : item_length,
            width: item_width === 0 ? 1 : item_width,
            height: item_height === 0 ? 1 : item_height,
            weight: finalWeight === 0 ? 1 : finalWeight,
            package_type: 'parcel'
          }
        ],
        service_id: SERVICES_IDS[serviceType],
        ship_date: selectedDate,
        label_size: '4x6',
        label_format: 'pdf'
      }
    };
  }  
  return axios({
    method: 'POST',
    url: '/api/v2/affiliates/manager',
    data: {
      emails: [reqData.email]
    }
  }).then(({ data: { data } }) => {
    const affiliateData = data?.find(item => item.email == reqData.email);
    return axios({
      method: 'POST',
      data: { affiliateId: affiliateData?.affiliate_manager, ...requestData },
      url: `${process.env.SHIPPING_CALCULATOR_API_URL}/shipments/create-shipment`,
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    }).then(({ data }) => {
      if (data) {
        notification.success({
          message: 'Generating Label',
          description: 'Successfully Generated Label',
          top: 65
        });
        const { shipmentId, Location, trackingNumber, shipmentCost, success } = data;
        window.open(Location);
        dispatch({ type: 'GENERATING_LABEL_SUCCESS' });
        return {
          payload: {
            id, trackingId: trackingNumber, labelUrl: Location, shipmentId, carrier, actualShippingFee: shipmentCost, labelDate: new Date(), success
          }
        };
      }
    }).catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message, success } = data || {};
      notification.error({
        message: 'Generating Label FAILED',
        description: message || 'Generating Label Failed',
        top: 65
      });
      dispatch({ type: 'GENERATING_LABEL_FAILED' });
      return { payload: { message, success } };
    });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message, success } = data || {};
    notification.error({
      message: 'Generating Label FAILED',
      description: message || 'Generating Label Failed',
      top: 65
    });
    dispatch({ type: 'GENERATING_LABEL_FAILED' });
    return { payload: { message, success } };
  });
};

export const markAsShipped = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'MARK_AS_SHIPPED_REQUEST' });
  return axios({
    method: 'POST',
    data: reqData,
    url: `${process.env.AO_API_URL}/order/mark-shipped`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'MARK_AS_SHIPPED_SUCCESS'});
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message, success} = data || {};
    notification.error({
      message: 'Mark as Shipped FAILED',
      description: message || 'Mark as Shipped Failed',
      top: 65
    });
    dispatch({ type: 'MARK_AS_SHIPPED_FAILED' });
    return { payload: { message, success } };
  });  
}

export const getOrderItemCount = (id) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'GET_ITEM_COUNT_REQUEST' });
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/order-item-count/${id}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'GET_ITEM_COUNT_SUCCESS', payload: data });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message, success} = data || {};
    dispatch({ type: 'GET_ITEM_COUNT_FAILED' });
    return { payload: { message, success } };
  });  
}

export const updateSupplierOrder = (data) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATE_SUPPLIER_ORDER_REQUEST' })
  return axios({
    method: 'PATCH',
    data: data,
    url: `${process.env.AO_API_URL}/order/update-supplier-order`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      notification.success({
        message: 'Updating Supplier Order',
        description: 'Successfully Updated Supplier Order',
        top: 65
      });
      return dispatch({ type: 'UPDATE_SUPPLIER_ORDER_SUCCESS' });
    }
  }).catch((error) => {
    notification.error({
      message: 'UPDATE SUPPLIER ORDER FAILED',
      description: error.message || 'Update Supplier Order Failed',
      top: 65
    });
    dispatch({ type: 'UPDATE_SUPPLIER_ORDER_FAILED' });
    return { error };
  })
}

export const getVacationStatus = (client_id) => (dispatch) => {
  dispatch({ type: 'GET_VACATION_STATUS_REQUEST ' })
  return axios({
    method: 'post',
    url: `${process.env.LISTER_BASE_URL}/api/get_vaccation_mode_status`,
    data: {
      client_id
    }
  }).then(({ data }) => {
    const { status, sucess, reason } = data || {}
    if (sucess) {
      return dispatch({ type: 'GET_VACATION_STATUS_SUCCESS', payload: { vacation_mode: status, reason } })
    } else {
      return dispatch({ type: 'GET_VACATION_STATUS_FAILED' })
    }
  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'VACATION STATUS',
      description: message || error.message || "Failed To Get",
      top: 65
    })
    return dispatch({ type: 'GET_VACATION_STATUS_FAILED' })
  })
}