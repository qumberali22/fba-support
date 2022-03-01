import axios from 'axios';
import { notification } from 'antd';
import { downloadSubscriptionInvoicePDF } from './utils/generatePDF';

export const getPaymentInvoices = () => (dispatch, getState) => {
  dispatch({ type: 'SUBSCRIPTION_INVOICES_GET_PAYMENT_INVOICE_REQUEST' });

  const { pageSize, pageNo } = getState().subscriptionInvoices;

  axios({
    method: 'get',
    url: '/stripe/invoices',
    params: {
      per: pageSize,
      page: pageNo
    }
  }).then(({ data, status }) => {
    if (status === 200) {
      return dispatch({
        type: 'SUBSCRIPTION_INVOICES_GET_PAYMENT_INVOICE_SUCCESS',
        payload: data
      });
    }

    notification.error({
      message: 'GET PAYMENT INVOICE',
      description: 'Something went wrong',
      top: 65
    });

    return dispatch({ type: 'SUBSCRIPTION_INVOICES_GET_PAYMENT_INVOICE_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'GET PAYMENT INVOICE',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'SUBSCRIPTION_INVOICES_GET_PAYMENT_INVOICE_FAILED' });
  });
};

export const setPageNumber = (pageNo) => (dispatch) => {
  dispatch({
    type: 'SUBSCRIPTION_INVOICES_SET_INVOICE_PAGE_NUMBER',
    payload: { pageNo }
  });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({
    type: 'SUBSCRIPTION_INVOICES_SET_INVOICE_PAGE_SIZE',
    payload: { pageSize }
  });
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
