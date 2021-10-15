import axios from 'axios';
import { notification } from 'antd';
import { findIndex } from 'lodash';
// import { currentUser } from '../../reducers/purchaseOrders/newPurchaseOrders/uploadPurchaseOrders';

export const getOrders = () => (dispatch, getState) => {
  const { currentUser: { authToken, id }, ordersFulfillment: { pagination } } = getState();
  dispatch({ type: 'FETCHING_ORDERS_FULFILLMENT_REQUEST' });
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/order/get-fulfillments/${id}?pagenum=${pagination.page_num}&perpage=${pagination.per_page}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { fulfillments, count: total } = data || {};
      return dispatch({ type: 'FETCHING_ORDERS_FULFILLMENT_SUCCESS', payload: { fulfillments, total } });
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
  } else if (field) {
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

export const generateLabel = (reqData) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'GENERATING_LABEL_REQUEST' });
  console.log('reqData ', reqData);

  const {
    name: warehouseName,
    address1: warehouseAddress1,
    address2: warehouseAddress2,
    city: warehouseCity,
    state: warehouseState,
    postalCode: warehousePostalCode,
    country: warehouseCountry
  } = reqData.order.warehouse;
  const {
    name: sourceName,
    address1: sourceAddress1,
    address2: sourceAddress2,
    addressType: sourceAddressType,
    phoneNo: sourcePhoneNo,
    city: sourceCity,
    state: sourceState,
    postalCode: sourcePostalCode,
    country: sourceCountry
  } = reqData.order.sourceOrderAddress;

  const requestData = {
    carrierCode: 'stamps_com',
    serviceCode: 'usps_priority_mail',
    packageCode: 'package',
    confirmation: 'delivery',
    shipDate: '2021-10-15',
    weight: {
      value: 3,
      units: 'ounces'
    },
    dimensions: {
      units: 'inches',
      length: 7,
      width: 5,
      height: 6
    },
    shipFrom: {
      name: warehouseName,
      company: 'Sale Support',
      street1: warehouseAddress1,
      street2: warehouseAddress2,
      street3: null,
      city: warehouseCity,
      state: warehouseState,
      postalCode: warehousePostalCode,
      country: 'US',
      phone: null,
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
    testLabel: true
  };
  return axios({
    method: 'POST',
    data: requestData,
    url: `${process.env.SHIPPING_CALCULATOR_API_URL}/orders/create-shipment`,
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
      console.log('res after ', data);
      window.open(data.Location);
      return dispatch({ type: 'GENERATING_LABEL_SUCCESS' });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'Generating Label FAILED',
      description: message || 'Generating Label Failed',
      top: 65
    });
    dispatch({ type: 'GENERATING_LABEL_FAILED' });
    return { error };
  });
};
