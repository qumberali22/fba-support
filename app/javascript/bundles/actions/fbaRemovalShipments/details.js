import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const sendToPO = (id) => (dispatch) => {
  dispatch({ type: 'PLACE_ORDER_FOR_FBA_REMOVAL_SHIPMENT_DETAILS_REQUEST' });

  return axios({
    method: 'post',
    url: `/api/v2/fba_removal_shipments/${id}/add_to_po`
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      notification.success({
        message: 'Place Order',
        description: message,
        top: 65
      });
      return dispatch({ type: 'PLACE_ORDER_FOR_FBA_REMOVAL_SHIPMENT_DETAILS_SUCCESS' });
    }

    notification.warning({
      message: 'Place Order',
      description: message,
      top: 65
    });
    return dispatch({ type: 'PLACE_ORDER_FOR_FBA_REMOVAL_SHIPMENT_DETAILS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Place Order',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'PLACE_ORDER_FOR_FBA_REMOVAL_SHIPMENT_DETAILS_FAILED' });
  });
};

export const getSkusForTrackingID = (trackingID) => (dispatch) => {
  dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_DETAILS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/fba_removal_shipments/by_tracking_id/${trackingID}`
  }).then(({ data }) => {
    return dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_DETAILS_SUCCESS', payload: data });
  }).catch(() => {
    notification.error({
      top: 80,
      message: 'Error in getSkusForTrackingID'
    });
    return dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_DETAILS_FAILED' });
  });
};

export const getLocationsForUser = (userId) => (dispatch) => {
  dispatch({ type: 'GET_USER_LOCATIONS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/locations/get',
    params: {
      user_id: userId
    }
  })
    .then(({ data }) => {
      dispatch({
        type: 'GET_USER_LOCATIONS_SUCCESS',
        payload: data
      });

      return { locations: data };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET USER LOCATIONS',
        top: 80,
        description: message || error.message
      });

      dispatch({ type: 'GET_USER_LOCATIONS_FAILED' });

      return { error };
    });
};

export const clearUserLocations = () => (dispatch) => {
  dispatch({ type: 'CLEAR_USER_LOCATIONS' });
};

export const saveItemForStorage = ({
  rowNumberForStorage,
  palletNumberForStorage,
  sellableQuantity,
  unSellableQuantity,
  userID,
  vendorItemId,
  removalId
}) => (dispatch) => {
  dispatch({ type: 'SAVE_ITEM_FOR_STORAGE_REQUEST' });
  let locationItems = [];
  // eslint-disable-next-line max-len
  if (vendorItemId) {
    locationItems = [{
      storeditem_id: vendorItemId,
      sellable_quantity: sellableQuantity,
      unsellable_quantity: unSellableQuantity
    }];
  }
  return axios({
    method: 'post',
    url: '/api/v2/locations',
    params: {
      location: {
        fba_removal_shipment_id: removalId,
        pallet: palletNumberForStorage,
        row: rowNumberForStorage,
        user_id: userID,
        location_items: locationItems
      }
    }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      return dispatch({ type: 'SAVE_ITEM_FOR_STORAGE_SUCCESS', success });
    }
    notification.warning({
      top: 80,
      message
    });
    return dispatch({ type: 'SAVE_ITEM_FOR_STORAGE_FAILED', success });
  }).catch(({ response, message }) => {
    const { data } = response || {};
    notification.error({
      top: 80,
      message: (data && data.message) ? data.message : message
    });
    return dispatch({ type: 'SAVE_ITEM_FOR_STORAGE_FAILED', success: false });
  });
};

export const saveShipmentForRemoval = ({
  id,
  received_quantity,
  sellable_quantity,
  unsellable_quantity,
  user_note,
  uploadedImages
}) => (dispatch) => {
  dispatch({ type: 'UPDATE_SHIPMENT_FOR_REMOVAL_REQUEST' });
  return axios({
    method: 'put',
    url: `/api/v2/fba_removal_shipments/${id}`,
    params: {
      fba_removal_shipment: {
        received_quantity,
        sellable_quantity,
        unsellable_quantity,
        user_note,
        rs_images_attributes: uploadedImages
      }
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      notification.success({
        top: 80,
        message: 'Successfully updated!'
      });
      return dispatch({ type: 'UPDATE_SHIPMENT_FOR_REMOVAL_SUCCESS' });
    }
    notification.warning({
      top: 80,
      message: 'Update not successful!'
    });
    return dispatch({ type: 'UPDATE_SHIPMENT_FOR_REMOVAL_FAILED' });
  }).catch(() => {
    notification.error({
      top: 80,
      message: 'Error in Updating shipment'
    });
    return dispatch({ type: 'UPDATE_SHIPMENT_FOR_REMOVAL_FAILED' });
  });
};

export const uploadImagesToS3 = (base64ImageList) => (dispatch) => {
  dispatch({ type: 'UPLOAD_IMAGES_REQUEST' });
  const file_list = base64ImageList.map(({ file_name, image }, index) => {
    const content_type = image.split(';base64')[0].split('data:')[1];
    const extension = content_type.split('/')[1];

    let fileName = `${file_name}.${extension}`;
    base64ImageList[index].file_name = fileName;

    return {
      file_name: fileName,
      content_type
    };
  });

  return axios({
    method: 'post',
    url: '/api/v2/fba_removal_shipments/presigned_urls',
    params: {
      file_list: JSON.stringify(file_list)
    }
  }).then(({ data }) => {
    const { urls } = data;

    const uploadList = urls.map(({ file_name, url }) => {
      const index = findIndex(base64ImageList, { file_name });

      let base64 = base64ImageList[index].image;
      const content_type = base64.split(';base64')[0].split('data:')[1];

      base64 = base64.replace(/^data:image\/\w+;base64,/, '');
      const buffer = new Buffer(base64, 'base64');

      const options = {
        headers: {
          'Content-Type': content_type
        }
      };

      const promise = axios.put(url, buffer, options);
      return promise;
    });

    return Promise.all(uploadList).then((res) => {
      const uploadedImages = res.map(({ config }) => {
        const { url } = config;
        const formatedUrl = url.substring(0, url.indexOf('?'));
        const { file_name } = file_list.find(({ file_name }) => {
          if (formatedUrl.includes(file_name)) {
            return file_name;
          }
        });
        return {
          url: formatedUrl,
          name: file_name,
          isUploadedOnS3: true
        };
      });
      return dispatch({ type: 'UPLOAD_IMAGES_SUCCESS', uploadedImages });
    });
  }).catch(() => {
    notification.error({
      top: 80,
      message: 'Error in Uploading images on S3',
    });
    return dispatch({ type: 'UPLOAD_IMAGES_FAILED' });
  });
};

export const submitAddToWorkOrder = ({
  id,
  isLooseQty,
  looseQty,
  boxQty,
  boxInQty,
  bundleQuantity
}) => (dispatch) => {
  dispatch({ type: 'ADD_TO_WORK_ORDER_FOR_SHIMENT_REMOVAL_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/fba_removal_shipments/${id}/generate_work_order`,
    data: {
      quantity: looseQty,
      bundle_quantity: bundleQuantity,
      box_qty: boxQty,
      case_qty: boxInQty,
      loose_box: isLooseQty
    }
  })
    .then(({ data }) => {
      const { fba_removal_shipment: removal, message } = data || {};
      dispatch({ type: 'ADD_TO_WORK_ORDER_FOR_SHIMENT_REMOVAL_SUCCESS' });

      notification.success({
        message: 'ADD TO WORK ORDER',
        description: message,
        top: 65
      });

      return { removal };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'ADD TO WORK ORDER',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'ADD_TO_WORK_ORDER_FOR_SHIMENT_REMOVAL_FAILED' });
      return { error }
    });
};