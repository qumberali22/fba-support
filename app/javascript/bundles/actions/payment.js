/* eslint-disable import/no-extraneous-dependencies */
import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { notification } from 'antd';
import { findIndex, isEmpty } from 'lodash';
import {
  downloadSubscriptionInvoicePDF,
  downloadCustomerInvoice,
  downloadRemovalInvoice
} from './utils/generatePDF';

export const createUserCard = ({ token, misc }) => (dispatch) => {
  dispatch({ type: 'CREATE_USER_CARD_FOR_PAYMENT_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/charges/add_card',
    headers: {
      'Content-Type': 'application/json'
    },
    data: {
      token,
      users_data: misc
    }
  }).then(({ data }) => {
    const { success, error } = data;
    if (success) {
      notification.success({
        message: 'Create Card',
        description: 'Card created successfully and set as default payment method!',
        top: 65
      });
      return dispatch({ type: 'CREATE_USER_CARD_FOR_PAYMENT_SUCCESS', success });
    }
    notification.error({
      message: 'Create Card',
      description: error,
      top: 65
    });
    return dispatch({ type: 'CREATE_USER_CARD_FOR_PAYMENT_FAILED', success });
  }).catch((error) => {
    let errorMessage = null;
    const { response } = error;
    const { data } = response || {};
    errorMessage = data && data.message;

    notification.error({
      message: 'Create Card',
      description: errorMessage || error.message,
      top: 65
    });

    return dispatch({ type: 'CREATE_USER_CARD_FOR_PAYMENT_FAILED' });
  });
};

export const initializeLoading = () => (dispatch) => {
  dispatch({ type: 'INITIALIZE_LOADING_FOR_TOKEN_GENERATION' });
};

export const terminateLoading = () => (dispatch) => {
  dispatch({ type: 'TERMINATE_LOADING_FOR_TOKEN_GENERATION' });
};

export const removeCardFromCustomer = (cardId, object) => (dispatch) => {
  dispatch({ type: 'DELETE_CARD_REQUEST' });
  const { cardType } = object || {};
  const text = (cardType ? 'card' : 'bank_account');

  return axios({
    method: 'delete',
    url: `/api/v2/charges/delete_card`,
    params: {
      "source_id": cardId,
      "source_type": text
    }
  }).then(({ data }) => {
    const { success, error } = data;
    if (success) {
      notification.success({
        message: `Remove ${text}`,
        description: `${text} removed successfully!`,
        top: 65
      });
      return dispatch({ type: 'DELETE_CARD_SUCCESS' });
    }
    notification.warning({
      message: `Remove ${text}`,
      description: error,
      top: 65
    });

    return dispatch({ type: 'DELETE_CARD_FAILED' });
  }).catch((error) => {
    notification.error({
      message: `Remove ${text}`,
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
    const { success, sources, default_card } = data;
    if (success === true) {
      return dispatch({ type: 'GET_CUSTOMER_CARDS_SUCCESS', payload: { cards: sources, default_card } });
    }
    notification.warning({
      message: 'GET CUSTOMER CARDS',
      description: 'user stripeID does not exist !',
      top: 65
    });

    return dispatch({ type: 'GET_CUSTOMER_CARDS_FAILED' });
  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GET CUSTOMER CARDS',
      description: message || error.message,
      top: 65
    });

    return dispatch({ type: 'GET_CUSTOMER_CARDS_FAILED' });
  });
};

export const updateCustomersDefaultCard = (card_id, card) => (dispatch) => {
  dispatch({ type: 'UPDATE_CUSTOMER_DEFAULT_CARD_REQUEST' });
  const source_type = card.cardType ? 'card' : 'bank_account'

  axios({
    method: 'post',
    url: '/api/v2/charges/update_default_card',
    params: {
      'source_id': card_id,
      'source_type': source_type
    }
  }).then(({ data }) => {
    const { success, customer, error } = data;

    if (success) {
      notification.success({
        message: 'Update Customer Default Payment Source',
        description: 'Default Payment Source successfully updated !',
        top: 65
      });
      return dispatch({ type: 'UPDATE_CUSTOMER_DEFAULT_CARD_SUCCESS', payload: { default_source: card_id } })
    }

    notification.error({
      message: 'Update Customer Default Payment Source',
      description: error,
      top: 65
    });

    return dispatch({ type: 'UPDATE_CUSTOMER_DEFAULT_CARD_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Update Customer Default Payment Source',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_CUSTOMER_DEFAULT_CARD_FAILED' });
  });
};

export const deleteSubscription = (subscriptionId) => (dispatch) => {
  dispatch({ type: 'CANCEL_SUBSCRIPTION_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/qb_subscriptions/${subscriptionId}`
  }).then(({ data }) => {
    const { sources } = data;

    const { success, cards, banks } = data;
    if (success) {
      notification.success({
        message: 'DELETE NOTIFICATION',
        description: 'Subscription Cancellation Succeeded',
        top: 65
      })
      return dispatch({ type: 'CANCEL_SUBSCRIPTION_SUCCESS' });
    } else {
      notification.error({
        message: 'DELETE NOTIFICATION',
        description: 'Subscription Cancellation Failed',
        top: 65,
      })
    }
  }).catch((error) => {
    notification.error({
      message: 'GET CUSTOMER CARDS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CANCEL_SUBSCRIPTION_FAILED' });
  });
}

export const getSubscription = () => (dispatch) => {
  dispatch({ type: 'GET_SUBSCRIPTION_REQUEST' });

  axios({
    method: 'get',
    url: '/api/v2/qb_subscriptions'
  }).then(({ data }) => {
    const { status = 200, error, cancelled_subscription, active_subscription } = data;

    if (status === 200) {
      return dispatch({
        type: 'GET_SUBSCRIPTION_SUCCESS',
        payload: { active_subscription, cancelled_subscription }
      });
    }

    if (status === 401) {
      notification.error({
        message: 'GET SUBSCRIPTION',
        description: error,
        top: 65
      });

      return dispatch({
        type: 'GET_SUBSCRIPTION_FAILED_WITH_401'
      });
    }

    notification.error({
      message: 'GET SUBSCRIPTION',
      description: error,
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

export const downloadShipmentInvoice = (invoiceId, { companyAddressObj, companyName, companyLogo }) => (dispatch, getState) => {
  dispatch({ type: 'DOWNLOAD_SHIPMENT_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/invoices/${invoiceId}`
  }).then(({ data }) => {
    const { shipment_invoice, shipment_invoice_items } = data;

    downloadCustomerInvoice({
      invoice: shipment_invoice,
      invoiceItems: shipment_invoice_items,
      chargeList: shipment_invoice.preparation_charges || [],
      companyAddressObj,
      companyName,
      companyLogo
    });

    return dispatch({ type: 'DOWNLOAD_SHIPMENT_SUCCESS' });
  }).catch((error) => {
    notification['error']({
      placement: 'bottomRight',
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'DOWNLOAD_SHIPMENT_FAILED' });
  });
};

export const downloadRemovalInvoices = (invoice) => (dispatch) => {
  downloadRemovalInvoice(invoice);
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
};

export const deleteAcount = () => (dispatch) => {
  dispatch({ type: 'DELETE_ACCOUNT_REQUEST' });

  return axios({
    method: 'DELETE',
    url: '/api/v2/users/remove_account'
  })
    .then(() => {
      const { origin } = window.location;
      window.location = origin;

      notification.success({
        message: 'DELETE ACCOUNT',
        description: 'Completed successfully!',
        top: 65
      });
      dispatch({ type: 'DELETE_ACCOUNT_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'DELETE ACCOUNT',
        description: error.message || message,
        top: 65
      });

      return dispatch({ type: 'DELETE_ACCOUNT_FAILED' });
    });
};

export const addBankAccountWithIntuit = ({ token, userId }) => (dispatch) => {
  dispatch({ type: 'ADD_BANK_ACCOUNT_WITH_INTUIT_REQUEST' });

  return axios({
    method: 'POST',
    url: '/api/v2/distro_charges/add_bank',
    data: {
      token,
      user_id: userId
    }
  }).then(({ data }) => {
    const { success } = data || {};
    if (success) {
      notification.success({
        message: 'ADD BANK ACCOUNT',
        description: 'Bank Account has been saved successfully',
        top: 65
      });
      return dispatch({ type: 'ADD_BANK_ACCOUNT_WITH_INTUIT_SUCCESS', payload: { isAdded: true } });
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'ADD BANK ACCOUNT',
      description: error.message || message,
      top: 65
    });

    dispatch({ type: 'ADD_BANK_ACCOUNT_WITH_INTUIT_FAILED' });
    return { error };
  })
};

export const getPlans = () => (dispatch) => {
  dispatch({ type: 'GET_SUBSCRIPTION_PLANS_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/qb_subscriptions/plans'
  })
    .then(({ data }) => {
      const { plans } = data;

      dispatch({
        type: 'GET_SUBSCRIPTION_PLANS_SUCCESS',
        payload: { plans }
      })
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET PLANS',
        description: message || error.message,
        top: 65
      });

      return dispatch({ type: 'GET_SUBSCRIPTION_PLANS_FAILED' });
    });
};

export const subscribeToPlan = ({ planId }) => (dispatch) => {
  dispatch({ type: 'SUBDCRIBE_TO_PLAN_REQUEST' });

  return axios({
    method: 'POST',
    url: '/api/v2/charges/subscribe_to_plan',
    data: {
      plan_id: planId
    }
  })
    .then(({ data }) => {
      const { success, message } = data || {};
      dispatch({ type: 'SUBDCRIBE_TO_PLAN_SUCCESS' });

      if (success) {
        notification.success({
          message: 'SUBSCRIBE TO PLAN',
          description: message || 'Plan has been subscribed successfully.',
          top: 65
        });
        return { isSuccess: success || true };
      } else {
        notification.error({
          message: 'SUBSCRIBE TO PLAN',
          description: message || 'Plan cannot be subscribed',
          top: 65
        })
        return { isSuccess: success || false }
      }
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'SUBSCRIBE TO PLAN',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'SUBDCRIBE_TO_PLAN_FAILED' });
      return { error };
    });
};

export const getAccessToken = ({ cardNumber, expiryMonth, expiryYear, cvc }) => (dispatch) => {
  dispatch({ type: 'ACCESS_TOKEN_REQUEST' })

  return axios({
    method: 'POST',
    url: `https://api.intuit.com/quickbooks/v4/payments/tokens`,
    headers: {
      'Content-Type': 'application/json'
    },
    data: {
      card: {
        number: cardNumber,
        expMonth: expiryMonth,
        expYear: expiryYear,
        cvc: cvc
      }
    }
  }).then(({ data }) => {
    const { value } = data || {};
    if (value) {
      notification.success({
        message: 'GETTING TOKEN SUCCESS',
        description: 'Access token has been successfully fetched',
        top: 65
      })
      return dispatch({ type: 'ACCESS_TOKEN_SUCCESSFUL', payload: { token: value } })
    }
  }).catch((error) => {

    let errorMessage = null;
    const { response } = error;
    const { data } = response || {};
    const { errors = [] } = data || {};

    const errorMessages = errors.map(({ message }) => message);
    if (errorMessages.length) errorMessage = errorMessages.join(', ');

    notification.error({
      message: 'GETTING TOKEN FAILED',
      description: errorMessage || error.message,
      top: 65
    })
    return dispatch({ type: 'ACCESS_TOKEN_FAILED' })
  })
}

export const saveMisc = ({ userId, misc }) => (dispatch) => {
  dispatch({ type: 'SAVE_MISC_REQUEST' });
  return axios({
    method: 'PUT',
    url: `/api/v2/users/${userId}/cc_info`,
    data: {
      users_data: misc
    }
  }).then(({ data }) => {
    const { status } = data;
    if (status) {
      return dispatch({ type: 'SAVE_MISC_SUCCESS', status });
    }
    notification.error({
      message: 'Save User Info',
      description: 'Unable to save.',
      top: 65
    });
    return dispatch({ type: 'SAVE_MISC_FAILED', status });
  }).catch(() => {
    notification.error({
      message: 'Save User Info',
      description: 'Unable to save.',
      top: 65
    });
    return dispatch({ type: 'SAVE_MISC_FAILED' });
  });
};

export const getBankAccountToken = ({ accountNo, name, phoneNo, rountingNumber, type }) => (dispatch) => {
  dispatch({ type: 'ACCESS_TOKEN_REQUEST' });

  return axios({
    method: 'POST',
    url: `https://api.intuit.com/quickbooks/v4/payments/tokens`,
    headers: {
      'Content-Type': 'application/json'
    },
    data: {
      bankAccount: {
        name: name,
        accountNumber: accountNo,
        phone: phoneNo,
        accountType: type.toUpperCase(),
        routingNumber: rountingNumber
      }
    }
  }).then(({ data }) => {
    const { value } = data || {};
    if (value) {
      notification.success({
        message: 'GETTING TOKEN SUCCESS',
        description: 'Access token has been successfully fetched',
        top: 65
      })
      return dispatch({ type: 'ACCESS_TOKEN_SUCCESSFUL', payload: { token: value } })
    }
    notification.error({
      message: 'GETTING TOKEN FAILED',
      description: 'Something went wrong !!',
      top: 65
    })
    return dispatch({ type: 'ACCESS_TOKEN_FAILED' })
  }).catch((error) => {

    let errorMessage = null;
    const { response } = error;
    const { data } = response || {};
    const { errors = [] } = data || {};

    const errorMessages = errors.map(({ message }) => message);
    if (errorMessages.length) errorMessage = errorMessages.join(', ');

    notification.error({
      message: 'GETTING TOKEN FAILED',
      description: errorMessage || error.message,
      top: 65
    })
    return dispatch({ type: 'ACCESS_TOKEN_FAILED' })
  })
}

export const retryInvoice = (subscription_id) => (dispatch, getState) => {
  dispatch({ type: 'RETRY_INVOICE_REQUEST' })
  return axios({
    method: 'POST',
    url: '/api/v2/charges/charge_subscription_manually',
    data: {
      charge: {
        subscription_id
      }
    }
  }).then(({ data }) => {
    const { success, message } = data || {};
    if (success) {
      notification.success({
        message: 'RETRY INVOICE',
        description: message || 'Invoice Successfull',
        top: 65
      });
      return dispatch({ type: 'RETRY_INVOICE_SUCCESS', payload: { success } })
    } else {
      notification.error({
        message: 'RETRY INVOICE',
        description: message || 'Invoice Failed',
        top: 65
      });
      dispatch({ type: 'RETRY_INVOICE_FAILED', payload: { success } })
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'RETRY INVOICE',
      description: message || error.message,
      top: 65
    });

    dispatch({ type: 'RETRY_INVOICE_FAILED' });
    return { error };

  })
}
