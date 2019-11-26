import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { notification } from 'antd';

export const createUserSubscription = ({ token }) => (dispatch, getState) => {
  dispatch({ type: 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_REQUEST' });

  axios({
    method: 'post',
    url: '/api/v2/user/create-subscription',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      token
    }
  }).then(({ data }) => {
    notification.success({
      message: 'Create Subscription',
      description: 'Subscription created successfully!',
      top: 65
    });
    return dispatch({ type: 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'Create Subscription',
      description: error.message,
      top: 65
    });

    dispatch({ type: 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_FAILED' });
  });
};
