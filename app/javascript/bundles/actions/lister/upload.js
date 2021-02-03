import axios from 'axios';
import { notification } from 'antd';

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_MASTER_STORAGE_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/storage_invoices/users'
  }).then(({ data }) => dispatch({ type: 'GET_USERS_FOR_MASTER_STORAGE_INVOICES_SUCCESS', payload: data })).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'GET USERS FOR STORAGE INVOICES',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'GET_USERS_FOR_MASTER_STORAGE_INVOICES_FAILED' });
    }
    notification.error({
      message: 'GET USERS FOR STORAGE INVOICES',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USERS_FOR_MASTER_STORAGE_INVOICES_FAILED' });
  });
};
