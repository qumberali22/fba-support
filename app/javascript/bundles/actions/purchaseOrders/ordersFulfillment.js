import axios from 'axios';
import { notification } from 'antd';
import { findIndex } from 'lodash';

export const getOrders = () => (dispatch, getState) => {
  const { currentUser: { authToken, id }, ordersFulfillment: { pagination, filters } } = getState();
  dispatch({ type: 'FETCHING_ORDERS_FULFILLMENT_REQUEST' });
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/get-fulfillments/${id}?pagenum=${pagination.page_num}&perpage=${pagination.per_page}`,
    params: { filters: JSON.stringify(filters || []) },
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { fulfillments, count: total, returnCounts, dueTodayCount } = data || {};
      return dispatch({ type: 'FETCHING_ORDERS_FULFILLMENT_SUCCESS', payload: { fulfillments, total, returnCounts, dueTodayCount } });
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING ORDERS FULFILLMENT FAILED',
      description: error.message || 'Fetching Orders Fulfillment Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_ORDERS_FULFILLMENT_FAILED' });
    return { error };
  });
};

export const setPageNum = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_FULFILLMENT_PAGE_NO', payload: { page_num } });
};

export const addToFilters = ({ field, operator, value }) => (dispatch, getState) => {
  const { filters } = getState().ordersFulfillment;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex === -1) {
    if (field) {
      filters.push({ field, operator, value });
    }
  } else if (field && value) {
    filters[filterIndex].value = value;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'ADD_ORDERS_FULFILLMENT_FILTERS', payload: { filters } });
};

export const resetFilters = () => (dispatch) => {
  dispatch({ type: 'RESET_ORDERS_FULFILLMENT_FILTERS', payload: { filters: [] } });
};

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_ORDERS_FULFILLMENT_PER_PAGE', payload: { per_page } });
};

export const updateOrder = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATING_ORDERS_FULFILLMENT_REQUEST' });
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
      return dispatch({ type: 'UPDATING_ORDERS_FULFILLMENT_SUCCESS', payload: success });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message, success} = data || {};
    dispatch({ type: 'UPDATING_ORDERS_FULFILLMENT_FAILED' });
    return { payload: { message, success } };
  });
};

export const markMissing = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'MARKING_ORDERS_MISSIN_REQUEST' });
  return axios({
    method: 'PATCH',
    data: reqData,
    url: `${process.env.AO_API_URL}/order/mark-as-missing`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { success } = data;
      return dispatch({ type: 'MARKING_ORDERS_MISSIN_SUCCESS', payload: success });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message, success} = data || {};
    dispatch({ type: 'MARKING_ORDERS_MISSIN_FAILED' });
    return { payload: { message, success } };
  });
};

export const generateLabel = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken }, ordersFulfillment: { pagination, filters } } = getState();
  dispatch({ type: 'GENERATING_LABEL_REQUEST' });
  const { id, marketplaceOrderId, orderItems, carrier, serviceType, selectedDate, item_height, item_length, item_weight, item_width, weight_unit } = reqData;
  const skus = orderItems.map((item) => item.sku )
  const orderItemIds = orderItems.map((item) => item.id )
  const marketplaceSource = orderItems[0]?.marketplaceSource;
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
  } = reqData.warehouse;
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
  } = reqData.sourceOrderAddress;
  if (sourceName.length >= 59) {
    sourceName = sourceName.substr(0,59);
  }
  let requestData = {};
  if (carrier === 'fedex' || carrier === 'ups' || carrier === 'stamps_com' || carrier === 'ups_walleted') {
    requestData = {
      orderId: marketplaceOrderId,
      sellerSkus: skus,
      orderItemsIds: orderItemIds,
      marketplaceSource,
      carrierCode: carrier,
      serviceCode: serviceType,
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
  } else if (carrier === 'usps') {
    requestData = {
      orderId: marketplaceOrderId,
      sellerSkus: skus,
      orderItemsIds: orderItemIds,
      marketplaceSource,
      carrierCode: carrier,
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
        service_id: serviceType === 'usps_priority' ? 158 : 157,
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

export const deleteLabel = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken }, ordersFulfillment: { pagination, filters } } = getState();
  dispatch({ type: 'VOIDING_LABEL_REQUEST' });
  return axios({
    method: 'POST',
    data: reqData,
    url: `${process.env.SHIPPING_CALCULATOR_API_URL}/shipments/cancel-shipment`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { id } = reqData;
      const { success } = data;
      dispatch({ type: 'VOIDING_LABE_SUCCESS' });
      return {
        payload: {
          id, trackingId: '', labelUrl: '', shipmentId: 0, carrier: '', success
        }
      };
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message, success} = data || {};
    notification.error({
      message: 'Voiding Label FAILED',
      description: message || 'Voiding Label Failed',
      top: 65
    });
    dispatch({ type: 'VOIDING_LABE_FAILED' });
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

export const updateDimensions = (data) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATING_DIMENSIONS_REQUEST' });
  return axios({
    method: 'POST',
    data,
    url: `${process.env.AO_API_URL}/order/update-dimensions`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'UPDATING_DIMENSIONS_SUCCESS' });
    }
  }).catch((error) => {
    dispatch({ type: 'UPDATING_DIMENSIONS_FAILED' });
    return {error}
  });
}

export const fetchShippingRates = (data) => (dispatch, getState) => {
  const { currentUser: { authToken, id }, ordersFulfillment: { pagination, filters } } = getState();
  dispatch({ type: 'FETCHING_SHIPPING_RATE_REQUEST' });
  const { postalCode: warehousePostalCode } = data.warehouse;
  const { postalCode: sourcePostalCode } = data.sourceOrderAddress;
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
    toPostalCode: sourcePostalCode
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

export const updateOrderItem = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATING_ORDER_ITEM_REQUEST' });
  return axios({
    method: 'PATCH',
    data: reqData,
    url: `${process.env.AO_API_URL}/order/update-order-item`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'UPDATING_ORDER_ITEM_SUCCESS' });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    dispatch({ type: 'UPDATING_ORDER_ITEM_FAILED' });
    return { error };
  });
};

export const markStranded = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'MARKING_ORDERS_STRANDED_REQUEST' });
  return axios({
    method: 'POST',
    data: reqData,
    url: `${process.env.AO_API_URL}/order/mark-stranded`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { success } = data;
      notification.success({
        message: 'Stranding Order',
        description: 'Successfully Stranded Order',
        top: 65
      });
      return dispatch({ type: 'MARKING_ORDERS_STRANDED_SUCCESS', payload: success });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message, success} = data || {};
    notification.error({
      message: 'Stranding Order',
      description: message || 'Mark Order as Stranded Failed',
      top: 65
    });
    return dispatch({ type: 'MARKING_ORDERS_STRANDED_FAILED', payload: false });
  });
};

export const getStrandedOrders = () => (dispatch, getState) => {
  const { currentUser: { authToken, id }, ordersFulfillment: { pagination, filters } } = getState();
  dispatch({ type: 'FETCHING_STRANDED_ORDERS_REQUEST' });
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/get-stranded-Orders`,
    params: { filters: JSON.stringify(filters || []) },
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    return dispatch({ type: 'FETCHING_STRANDED_ORDERS_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'FETCHING STRANDED ORDERS FAILED',
      description: error.message || 'Fetching Orders Fulfillment Failed',
      top: 65
    });
    dispatch({ type: 'FETCHING_STRANDED_ORDERS_FAILED' });
    return { error };
  });
};

export const updateFinancialReport = (data) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'UPDATE_FINANCIAL_REPORT_REQUEST' })
  return axios({
    method: 'POST',
    url: '/api/v2/reports/financial_event_updation',
    data,
    headers: {
      'Authorization': `${authToken}`
    }
  }).then((data) => {
    if (data) {
      notification.success({
        message: 'Updating Financial Order',
        description: 'Successfully Updated Financial Report',
        top: 65
      });
      return dispatch({ type: 'UPDATE_FINANCIAL_REPORT_SUCCESS' });
    }
  }).catch((error) => {
    notification.error({
      message: 'UPDATE FINANCIAL REPORT FAILED',
      description: error.message || 'Update Financial Report Failed',
      top: 65
    });
    return dispatch({ type: 'UPDATE_FINANCIAL_REPORT_FAILED', payload: error });
  })
}
