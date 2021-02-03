import axios from 'axios';
import { notification } from 'antd';

export const submitWalkmartFile = ({ url }) => (dispatch) => {
  dispatch({
    type: 'SUBMIT_WALMART_FILE_FOR_JSON_REQUEST',
    payload: { fetching: true }
  });

  return axios({
    method: 'POST',
    url: '/api/v2/file_uploads/submit_walmart_file',
    data: { url }
  })
    .then(({ data }) => {
      dispatch({
        type: 'SUBMIT_WALMART_FILE_FOR_JSON_SUCCESS',
        payload: { fetching: false }
      });

      notification.success({
        message: 'SUBMIT WALMART FILE',
        description: data.message,
        top: 65
      });
      return { isSuccess: true };
    })
    .catch(({ response, message }) => {
    notification.error({
      message: 'SUBMIT WALMART FILE',
      description: response?.data?.message || message,
      top: 65
    });

    dispatch({
      type: 'SUBMIT_WALMART_FILE_FOR_JSON_FAILED',
      payload: { fetching: false }
    });

    return { isSuccess: false };
  });
};

export const setFetching = ({ fetching }) => (dispatch) => {
  dispatch({
    type: 'SUBMIT_WALMART_FILE_FOR_JSON_REQUEST',
    payload: { fetching }
  });
}
