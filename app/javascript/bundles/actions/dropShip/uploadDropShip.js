import axios from 'axios';
import { notification } from 'antd';


export const uploadFileOnS3 = (products, fileName) => (dispatch) => {
  dispatch({ type: 'UPLOAD_DROP_SHIP_FILE_REQUEST' });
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
      .then(() => dispatch({ type: 'UPLOAD_DROP_SHIP_FILE_SUCCESS' }));
  }).catch(() => {
    notification.error({
      top: 65,
      message: 'UPLOAD DROP SHIP FILE',
      description: 'Unable to upload DropShip file on S3'
    });
    dispatch({ type: 'UPLOAD_DROP_SHIP_FILE_FAILED' });
  });
};

export const saveFileName = (fileName) => (dispatch) => {
  dispatch({ type: 'SAVE_FILENAME_FOR_UPLOAD_DROP_SHIP_FILE_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/drop_ships',
    params: {
      file_path: `https://s3.us-west-1.amazonaws.com/fba.support-dev/${fileName}`
    }
  }).then(() => {
    notification.success({
      top: 65,
      message: 'UPLOAD DROP SHIP FILE',
      description: 'Drop Ship file uploaded successfully'
    });
    return dispatch({ type: 'SAVE_FILENAME_FOR_UPLOAD_DROP_SHIP_FILE_SUCCESS' });
  }).catch(() => {
    notification.error({
      top: 65,
      message: 'SAVE DROP SHIP FILE NAME'
    });
    return dispatch({ type: 'SAVE_FILENAME_FOR_UPLOAD_DROP_SHIP_FILE_FAILED' });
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

export const updateWalMartStatus = (value, id) => (dispatch) => {
  dispatch({ type: 'UPDATE_USER_ACCOUNT_FOR_WALMART_PLUS_REQUEST' })

  return axios({
    method: 'PUT',
    url: `/api/v2/users/${id}`,
    data: {
      user: {
        is_walmart_plus_account: value
      }
    }
  }).then(({ data }) => {
    const { status, message } = data;
    if (status === true) {
      notification.success({
        message: message,
        description: 'Walmart Plus Account updation successful',
        top: 65
      })
      dispatch({ type: 'UPDATE_USER_ACCOUNT_FOR_WALMART_PLUS_SUCCESS' })
      dispatch({ type: 'UPDATE_USER', payload: { is_walmart_plus_account: value } });
    }
  }).catch((error) => {
    notification.error({
      message: 'WALMART PLUS FAILED',
      description: error.message,
      top: 65
    })
    dispatch({ type: 'UPDATE_USER_ACCOUNT_FOR_WALMART_PLUS_FAILED' })
  })

}

export const UpdateTwoStepStatus = (value) => (dispatch) => {
  dispatch({ type: 'UPDATE_TWO_STEP_STATUS_REQUEST' })

  return axios({
    method: 'PUT',
    url: `/api/v2/drop_ships/all_two_step_shipping_status`,
    params: { 
      two_step_shipping_status: value
    }
  }).then(({ data }) => {
    const { status, message } = data;
    if (status === true) {
      notification.success({
        message: message,
        description: 'TWO STEP STATUS UPDATION SUCCESSFUL',
        top: 65
      })
      dispatch({ type: 'UPDATE_TWO_STEP_STATUS_SUCCESS' });
      dispatch({ type: 'UPDATE_USER', payload: { two_step_shipping_status: value } });
    }
  }).catch((error) => {
    notification.error({
      message: 'TWO STEP STATUS UPDATION FAILED',
      description: error.message,
      top: 65
    })
    dispatch({ type: 'UPDATE_TWO_STEP_STATUS_FAILED' })
  })

}
