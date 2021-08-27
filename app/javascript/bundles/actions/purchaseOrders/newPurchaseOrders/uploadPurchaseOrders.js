import axios from 'axios';
import { extend } from 'lodash';
import { notification } from 'antd';

export const getVendors = () => (dispatch) => {
  dispatch({ type: 'GET_VENDORS_FOR_UPLOAD_PO_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/vendors'
  }).then(({ data }) => {
    const { message } = data;
    return dispatch({ type: 'GET_VENDORS_FOR_UPLOAD_PO_SUCCESS', payload: message });
  }).catch((error) => {
    notification.error({
      message: 'GET VENDORS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDORS_FOR_UPLOAD_PO_FAILED' });
  });
};

export const uploadFileOnS3 = (products, fileName) => (dispatch) => {
  dispatch({ type: 'UPLOAD_PO_FILE_REQUEST' });
  const json = JSON.stringify(products);
  return axios({
    method: 'get',
    url: '/api/v2/pos/presiged_url',
    params: {
      file_name: fileName
    }
  }).then(({ data }) => {
    const { url } = data;
    const signedRequest = url;

    const options = {
      headers: {
        'Content-Type': 'application/json'
      }
    };
    return axios.put(signedRequest, json, options)
      .then(() => dispatch({ type: 'UPLOAD_PO_FILE_SUCCESS', url: signedRequest }));
  }).catch(() => {
    notification.error({
      top: 65,
      message: 'UPLOAD PO FILE',
      description: 'Unable to upload po file on S3'
    });
    dispatch({ type: 'UPLOAD_PO_FILE_FAILED' });
  });
};

export const saveFileName = ({ fileName, po_name, presignedUrl }) => (dispatch) => {

  const splittedPreSignedUrl = presignedUrl.split("/")
  const slicedPreSignedUrl = splittedPreSignedUrl.slice(0, splittedPreSignedUrl.length - 1);
  const finalPreSignedUrl = slicedPreSignedUrl.join('/')

  const params = {
    file_path: `${finalPreSignedUrl}/${fileName}`
  };

  if (po_name) {
    extend(params, {
      po_name
    });
  }
  dispatch({ type: 'SAVE_FILENAME_FOR_UPLOAD_PO_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/pos',
    params
  }).then(() => {
    notification.success({
      top: 65,
      message: 'UPLOAD PO FILE',
      description: 'PO file uploaded successfully'
    });
    return dispatch({ type: 'SAVE_FILENAME_FOR_UPLOAD_PO_SUCCESS' });
  }).catch(() => {
    notification.error({
      top: 65,
      message: 'SAVE PO FILE NAME'
    });
    return dispatch({ type: 'SAVE_FILENAME_FOR_UPLOAD_PO_FAILED' });
  });
};

export const updateServerlessDB = (fileName) => (dispatch) => {
  dispatch({ type: 'SYNC_SERVERLESS_DB_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/repricer/bulk_update_products',
    params: {
      bulk: { fileURL: `https://s3.us-west-1.amazonaws.com/fba.support-dev/${fileName}` }
    }
  }).then(() => {
    return dispatch({ type: 'SYNC_SERVERLESS_DB_SUCCESS' });
  }).catch(() => {
    return dispatch({ type: 'SYNC_SERVERLESS_DB_FAILED' });
  });
};

export const saveCompanyAddress = ({
  title,
  city,
  addressTwo,
  addressOne,
  zipcode,
  stateProvince,
  country
}) => (dispatch) => {
  dispatch({ type: 'SAVE_COMPANY_ADDRESSES_REQUEST' });
  const address = {
    title,
    address_line_1: addressOne,
    address_line_2: addressTwo,
    city,
    zipcode,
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
    const { status, message, messages } = data;
    if (status === 200) {
      notification.success({
        message: 'SAVE COMPANY ADDRESSES',
        description: message,
        top: 65
      });
      return dispatch({ type: 'SAVE_COMPANY_ADDRESSES_SUCCESS' });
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

export const saveNewVendors = (newVendorValue) => (dispatch) => {
  dispatch({ type: 'ADD_VENDOR_FOR_UPLOAD_PO_REQUEST' });

  const vendor = {
    name: newVendorValue
  };

  return axios({
    method: 'post',
    url: '/api/v2/users/add_vendor',
    params: {
      vendor: JSON.stringify(vendor)
    }
  }).then(({ data }) => {

    const { status, message, vendor } = data;
    const { name } = vendor;
    if (status === 200) {
      notification.success({
        message: 'New Vendor',
        description: `Vendor ${name} added successfully!`,
        top: 60
      });
      return dispatch({ type: 'ADD_VENDOR_FOR_UPLOAD_PO_SUCCESS' });
    } else {
      notification.warning({
        message: 'New Vendor',
        description: message,
        top: 60
      });
      return dispatch({ type: 'ADD_VENDOR_FOR_UPLOAD_PO_FAILED' });
    }
  }).catch((error) => {
    notification.error({
      message: 'New Vendor',
      description: error.message,
      top: 60
    });
    return dispatch({ type: 'ADD_VENDOR_UPLOAD_PO_FAILED' });
  });
}