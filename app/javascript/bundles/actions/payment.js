import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { notification } from 'antd';

export const createUserSubscription = ({ token }) => (dispatch) => {
  dispatch({ type: 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/charges/add_card',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      token
    }
  }).then(({ data }) => {
    const { success, error } = data;
    if (success) {
      notification.success({
        message: 'Create Subscription',
        description: 'Subscription created successfully!',
        top: 65
      });
      return dispatch({ type: 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_SUCCESS', success });
    }
    notification.error({
      message: 'Create Subscription',
      description: error,
      top: 65
    });
    return dispatch({ type: 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_FAILED', success });
  }).catch((error) => {
    notification.error({
      message: 'Create Subscription',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_FAILED' });
  });
};

export const initializeLoading = () => (dispatch) => {
  dispatch({ type: 'INITIALIZE_LOADING_FOR_TOKEN_GENERATION' });
};

export const terminateLoading = () => (dispatch) => {
  dispatch({ type: 'TERMINATE_LOADING_FOR_TOKEN_GENERATION' });
};

export const removeCardFromCustomer = (cardId) => (dispatch) => {
  dispatch({ type: 'DELETE_CARD_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/charges/${cardId}/delete_card`
  }).then(({ data }) => {
    const { success, error } = data;
    if (success) {
      notification.success({
        message: 'REMOVE CREDIT CARD',
        description: 'Credit card removed successfully!',
        top: 65
      });
      return dispatch({ type: 'DELETE_CARD_SUCCESS' });
    }
    notification.warning({
      message: 'REMOVE CREDIT CARD',
      description: error,
      top: 65
    });

    return dispatch({ type: 'DELETE_CARD_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'REMOVE CREDIT CARD',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'DELETE_CARD_FAILED' });
  });
};

export const getCardsForUser = (id) => (dispatch) => {
  dispatch({ type: 'GET_CUSTOMER_CARDS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/charges/${id}/by_user`
  }).then(({ data }) => {
    const { cards, customer, success } = data;
    if (success) {
      const { default_source } = customer;
      return dispatch({ type: 'GET_CUSTOMER_CARDS_SUCCESS', payload: { cards: cards.data, default_card: default_source } });
    }
    notification.warning({
      message: 'GET CUSTOMER CARDS',
      description: 'user stripeID does not exist !',
      top: 65
    });

    return dispatch({ type: 'GET_CUSTOMER_CARDS_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'GET CUSTOMER CARDS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_CUSTOMER_CARDS_FAILED' });
  });
};

export const updateCustomersDefaultCard = (card_id) => (dispatch) => {
  dispatch({ type: 'UPDATE_CUSTOMER_DEFAULT_CARD_REQUEST' });

  axios({
    method: 'post',
    url: '/api/v2/charges/update_default_card',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      card_id
    }
  }).then(({ data }) => {
    const { success, customer, error } = data;

    if (success) {
      const { default_source } = customer;

      notification.success({
        message: 'UPDATE CUSTOMER DEFAULT CARD',
        description: 'Default card successfully updated !',
        top: 65
      });

      return dispatch({ type: 'UPDATE_CUSTOMER_DEFAULT_CARD_SUCCESS', payload: { default_source } });
    }

    notification.error({
      message: 'UPDATE CUSTOMER DEFAULT CARD',
      description: error,
      top: 65
    });

    return dispatch({ type: 'UPDATE_CUSTOMER_DEFAULT_CARD_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE CUSTOMER DEFAULT CARD',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_CUSTOMER_DEFAULT_CARD_FAILED' });
  });
};

export const getSubscription = () => (dispatch) => {
  dispatch({ type: 'GET_SUBSCRIPTION_REQUEST' });

  axios({
    method: 'get',
    url: '/stripe/get_subscription'
  }).then(({ data }) => {
    const { status } = data;

    if (status === 200) {
      const {
        trial_start: trialStart,
        trial_end: trialEnd,
        next_charge_on: nextChargeOn,
        cancelled,
        cancel_at: cancelAt,
        user: { valid_subscription: validSubscription }
      } = data;

      return dispatch({
        type: 'GET_SUBSCRIPTION_SUCCESS',
        payload: {
          trialStart,
          trialEnd,
          nextChargeOn,
          cancelled,
          cancelAt,
          validSubscription
        }
      });
    }

    if (status === 401) {
      return dispatch({
        type: 'GET_SUBSCRIPTION_FAILED_WITH_401'
      });
    }

    notification.error({
      message: 'GET SUBSCRIPTION',
      description: 'Something went wrong',
      top: 65
    });

    return dispatch({ type: 'GET_SUBSCRIPTION_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'GET SUBSCRIPTION',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_SUBSCRIPTION_FAILED' });
  });
};
