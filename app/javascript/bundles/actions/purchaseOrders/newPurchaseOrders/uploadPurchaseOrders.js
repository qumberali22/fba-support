import axios from 'axios';
import { notification } from 'antd';

export const getCompanyAddresses = () => (dispatch) => {
  dispatch({ type: 'GET_COMPANY_ADDRESSES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/addresses/company_addresses'
  }).then(({ data }) => {
    const { status, addresses } = data;
    if (status === 200) {
      return dispatch({ type: 'GET_COMPANY_ADDRESSES_SUCCESS', payload: addresses });
    }
    notification.warning({
      message: 'GET COMPANY ADDRESSES',
      description: 'Error in fetching company addresses',
      top: 65
    });
    return dispatch({ type: 'GET_COMPANY_ADDRESSES_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'GET COMPANY ADDRESSES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_COMPANY_ADDRESSES_FAILED' });
  });
};

export const saveCompanyAddress = ({
  title,
  city,
  addressTwo,
  addressOne,
  zipCode,
  stateProvince,
  country
}) => (dispatch) => {
  dispatch({ type: 'SAVE_COMPANY_ADDRESSES_REQUEST' });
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
      id: 1,
      address
    }
  }).then(({ data }) => {
    const { status, message } = data;
    if (status === 200) {
      notification.success({
        message: 'SAVE COMPANY ADDRESSES',
        description: message,
        top: 65
      });
      return dispatch({ type: 'SAVE_COMPANY_ADDRESSES_SUCCESS' });
    }
    notification.warning({
      message: 'SAVE COMPANY ADDRESSES',
      description: message,
      top: 65
    });
    return dispatch({ type: 'SAVE_COMPANY_ADDRESSES_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'SAVE COMPANY ADDRESSES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'SAVE_COMPANY_ADDRESSES_FAILED' });
  });
};
