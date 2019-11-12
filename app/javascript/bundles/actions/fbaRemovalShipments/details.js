import axios from 'axios';
import { findIndex, find } from 'lodash';

export const getSkusForTrackingID = (trackingID) => (dispatch, getState) => {
  dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_DETAILS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/fba_removal_shipments/by_tracking_id/${trackingID}`
  }).then(({ data }) => {
    return dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_DETAILS_SUCCESS', payload: data });
  }).catch((error) => {
    return dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_DETAILS_FAILED' });
  });
};

export const saveShipmentForRemoval = ({id,quantityValue,productStatusValue,uploadedImages}) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_SHIPMENT_FOR_REMOVAL_REQUEST' });
  console.log('id: ',id,'\n','received_quantity: ',quantityValue,'\n','user_recorded_condition: ',productStatusValue,'\n','pictures: ', uploadedImages);
  return axios({
    method: 'put',
    url: `/api/v2/fba_removal_shipments/${id}`,
    params: {
      received_quantity: quantityValue,
      user_recorded_condition: productStatusValue,
      pictures: uploadedImages
    }
  }).then(({ data }) => {
    console.log({data})
    return dispatch({ type: 'UPDATE_SHIPMENT_FOR_REMOVAL_SUCCESS', payload: data });
  }).catch((error) => {
    return dispatch({ type: 'UPDATE_SHIPMENT_FOR_REMOVAL_FAILED' });
  });
};

export const uploadImagesToS3 = (base64ImageList) => (dispatch, getState) => {
  dispatch({ type: 'UPLOAD_IMAGES_REQUEST' });

  const file_list = base64ImageList.map(({ file_name, image }, index) => {
    const content_type = image.split(';base64')[0].split('data:')[1];
    const extension = content_type.split('/')[1];

    let fileName = `SKU_${index}.${extension}`;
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
      const uploadedImages = res.map(({config}) => {
        const { url } = config;
        const formatedUrl = url.substring(0, url.indexOf('?'));
        const { file_name } = file_list.find(({file_name}) => {
          if (formatedUrl.includes(file_name)){
            return file_name;
          }
        });
        return {
          image_url: formatedUrl,
          name: file_name
        }
      });
      return dispatch({ type: 'UPLOAD_IMAGES_SUCCESS', payload: uploadedImages});
    });

  }).catch((error) => {

    console.log('Error: ', error);
    return dispatch({ type: 'UPLOAD_IMAGES_FAILED' });
  });
}