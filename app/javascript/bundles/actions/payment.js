/* eslint-disable import/no-extraneous-dependencies */
import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { notification } from 'antd';
import { findIndex } from 'lodash';
import {
  downloadSubscriptionInvoicePDF,
  downloadCustomerInvoice,
  downloadRemovalInvoice
} from './utils/generatePDF';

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
        message: 'Create Card',
        description: 'Card created successfully!',
        top: 65
      });
      return dispatch({ type: 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_SUCCESS', success });
    }
    notification.error({
      message: 'Create Card',
      description: error,
      top: 65
    });
    return dispatch({ type: 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_FAILED', success });
  }).catch((error) => {
    notification.error({
      message: 'Create Card',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CREATE_USER_SUBSCRIPTION_FOR_PAYMENT_FAILED' });
  });
};

export const getAccessToken = (public_token) => (dispatch) => {
  // dispatch({ type: 'ADD_USER_ACCOUNT_FOR_PAYMENT_REQUEST' });

  console.log(public_token);

  return axios({
    method: 'post',
    url: '/api/v2/plaid/generate_access_token',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    data: {
      public_token
    }
  }).then((data) => {
    console.log('Response of generate_access_token', { data });
    return 'dummy response';
    // const { success, error } = data;
    // if (success) {
    //   notification.success({
    //     message: 'Add Account',
    //     description: 'Your Bank Account has been added successfully!',
    //     top: 65
    //   });
    //   return dispatch({ type: 'ADD_USER_ACCOUNT_FOR_PAYMENT_SUCCESS', success });
    // }
    // notification.error({
    //   message: 'Add Account',
    //   description: error,
    //   top: 65
    // });
    // return dispatch({ type: 'ADD_USER_ACCOUNT_FOR_PAYMENT_FAILED', success });
  }).catch((error) => {
    notification.error({
      message: 'Add Account',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'ADD_USER_ACCOUNT_FOR_PAYMENT_FAILED' });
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
    const { cards, customer, coupon_code, success } = data;
    // cards.data.push({
    //   id: 'account_1GFcFeCX1MGvTYjdQ1U1QVj1', object: 'account', address_city: null, address_country: null, address_line1: null, address_line1_check: null, address_line2: null, address_state: null, address_zip: '24242', address_zip_check: 'pass', brand: 'Bank', country: 'US', customer: 'cus_Gm6LvMfbjxhq2G', cvc_check: 'pass', dynamic_last4: null, exp_month: 4, exp_year: 2022, fingerprint: 'WKejQIR8je1iCcq6', funding: 'credit', last4: '4242', metadata: {}, name: null, tokenization_method: null
    // });
    // cards.data = null;
    if (success) {
      const { default_source } = customer;
      return dispatch({ type: 'GET_CUSTOMER_CARDS_SUCCESS', payload: { cards: cards.data, coupon_code, default_card: default_source } });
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
        user: {
          valid_subscription: validSubscription,
          payable_invoice: payableInvoice
        }
      } = data;

      return dispatch({
        type: 'GET_SUBSCRIPTION_SUCCESS',
        payload: {
          trialStart,
          trialEnd,
          nextChargeOn,
          cancelled,
          cancelAt,
          validSubscription,
          payableInvoice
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

export const getPaymentInvoices = () => (dispatch, getState) => {
  dispatch({ type: 'GET_PAYMENT_INVOICE_REQUEST' });

  const {
    pageSize,
    pageNo,
    filters,
    sortOptions
  } = getState().payment.invoice;

  axios({
    method: 'get',
    url: '/api/v2/combined_invoices',
    params: {
      filters_hash: {
        filters,
        sortOptions
      },
      page: pageNo,
      per: pageSize
    }
  }).then(({ data, status }) => {
    if (status === 200) {
      return dispatch({
        type: 'GET_PAYMENT_INVOICE_SUCCESS',
        payload: data
      });
    }

    notification.error({
      message: 'GET PAYMENT INVOICE',
      description: 'Something went wrong',
      top: 65
    });

    return dispatch({ type: 'GET_PAYMENT_INVOICE_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'GET PAYMENT INVOICE',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_PAYMENT_INVOICE_FAILED' });
  });
};

export const setPageNumber = (pageNo) => (dispatch) => {
  dispatch({
    type: 'SET_INVOICE_PAGE_NUMBER',
    payload: { pageNo }
  });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({
    type: 'SET_INVOICE_PAGE_SIZE',
    payload: { pageSize }
  });
};

export const setInvoiceFilter = (invoiceType) => (dispatch, getState) => {
  const { filters } = getState().payment.invoice;
  const filterIndex = findIndex(filters, { field: 'invoiceable_type' });
  if (filterIndex === -1) {
    if (invoiceType) {
      filters.push({
        field: 'invoiceable_type',
        operator: 'in',
        value: invoiceType
      });
    }
  } else if (invoiceType) {
    filters[filterIndex].value = invoiceType;
  } else if (!invoiceType) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_PAYMENT_INVOICES', payload: { filters } });
};

export const setPaidFilter = (isPaid) => (dispatch, getState) => {
  const { filters } = getState().payment.invoice;
  const filterIndex = findIndex(filters, { field: 'paid' });
  if (filterIndex === -1) {
    if (isPaid) {
      filters.push({
        field: 'paid',
        operator: 'equal',
        value: isPaid
      });
    }
  } else if (isPaid) {
    filters[filterIndex].value = isPaid;
  } else if (!isPaid) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_PAYMENT_INVOICES', payload: { filters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_PAYMENT_INVOICES', payload: { sortOptions } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().payment.invoice;

  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: 'contains',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_PAYMENT_INVOICES', payload: { filters } });
};

export const downloadSubscriptionInvoice = (invoice) => (dispatch) => {
  const {
    description,
    invoice_name: invoiceName,
    amount_due: amountDue,
    amount_paid: amountPaid,
    created_at: createdAt,
    invoice_from: invoiceFrom,
    invoice_to: invoiceTo,
    user: { full_name: userName }
  } = invoice;

  downloadSubscriptionInvoicePDF({
    invoiceName,
    userName,
    createdAt,
    description,
    amountPaid,
    amountDue,
    invoiceFrom,
    invoiceTo
  });
  dispatch({ type: 'DOWNLOAD_SUBSCRIPTION_INVOICE' });
};

export const downloadShipmentInvoice = (invoice) => (dispatch) => {
  const {
    preparation_charges: chargeList = [],
    shipment_invoice_items: invoiceItems
  } = invoice;

  downloadCustomerInvoice({
    invoice,
    invoiceItems,
    chargeList
  });
  dispatch({ type: 'DOWNLOAD_SHIPMENT_INVOICE' });
};

export const downloadRemovalInvoices = (invoice) => (dispatch) => {
  const {
    name: invoiceName,
    user_name: userName,
    created_at: createdAt,
    removal_box_invoices: removalBoxInvoices
  } = invoice;

  downloadRemovalInvoice({
    invoiceName,
    userName,
    createdAt,
    removalBoxInvoices
  });

  dispatch({ type: 'DOWNLOAD_REMOVAL_INVOICE' });
};

export const verifyAndAddCoupon = (coupon) => (dispatch) => {
  dispatch({ type: 'ADD_COUPON_REQUEST' });

  return axios({
    method: 'post',
    url: '/stripe/check_valid_coupon_for_user',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      coupon_code: coupon
    }
  }).then(({ data }) => {
    const { success, error } = data;
    if (success) {
      notification.success({
        message: 'Add Coupon Code',
        description: 'Completed successfully!',
        top: 65
      });
      return dispatch({ type: 'ADD_COUPON_SUCCESS', success });
    }
    notification.error({
      message: 'Add Coupon Code',
      description: error,
      top: 65
    });
    return dispatch({ type: 'ADD_COUPON_FAILED', success });
  }).catch((error) => {
    let errorMessage = error.message || '';
    if (error.response && error.response.data && error.response.data.message) {
      errorMessage = error.response.data.message || '';
    }

    notification.error({
      message: 'Add Coupon Code',
      description: errorMessage,
      top: 65
    });

    return dispatch({ type: 'ADD_COUPON_FAILED' });
  });
}
