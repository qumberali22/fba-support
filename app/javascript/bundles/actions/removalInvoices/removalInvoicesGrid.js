import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex } from 'lodash';
import { notification } from 'antd';
import { downloadCustomerInvoice, calculateTotalAmount } from '../utils/generatePDF';

export const clearInvoiceData = () => (dispatch) => {
  dispatch({ type: 'CLEAR_UPDATED_ROW_FOR_REMOVAL_INVOICE' });
};

const mapPayload = ({ shipment_invoice, shipment_invoice_items }) => {
  const payload = {
    invoice: shipment_invoice,
    invoiceItems: shipment_invoice_items
  };

  if (shipment_invoice.preparation_charges) {
    payload.chargeList = [...shipment_invoice.preparation_charges];
  }

  return payload;
};

export const getInvoice = (invoiceId) => (dispatch) => {
  dispatch({ type: 'GET_REMOVAL_INVOICE_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/invoices/${invoiceId}`
  }).then(({ data }) => {
    const { status } = data;

    if (status === 200) {
      const { shipment_invoice, shipment_invoice_items } = data;

      const payload = mapPayload({ shipment_invoice, shipment_invoice_items });
      return dispatch({ type: 'GET_REMOVAL_INVOICE_SUCCESS', payload });
    }
    notification.error({
      message: 'Get Removal Invoice',
      description: `Cannot get InvoiceID: ${invoiceId}`,
      top: 65
    });
    return dispatch({ type: 'GET_REMOVAL_INVOICE_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Get Removal Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_REMOVAL_INVOICE_FAILED' });
  });
};

export const updateInvoice = (id, field, value) => (dispatch) => {
  dispatch({ type: 'UPDATE_REMOVAL_INVOICE_REQUEST' });
  const shipment_invoice = {
    [field]: value
  };
  return axios({
    method: 'patch',
    url: `/api/v2/invoices/${id}`,
    params: {
      shipment_invoice
    }
  }).then(({ data }) => {
    const { status, shipment_invoice } = data;
    if (status === 200) {
      return dispatch({ type: 'UPDATE_REMOVAL_INVOICE_SUCCESS', payload: shipment_invoice });
    }
    notification.error({
      message: 'UPDATE_INVOICE',
      description: 'Invoice not updated successfully',
      top: 65
    });
    return dispatch({ type: 'UPDATE_REMOVAL_INVOICE_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE_INVOICE',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_REMOVAL_INVOICE_FAILED' });
  });
};

export const setUserFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().customerInvoices;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: 'in',
        value: userId
      });
    }
  } else {
    if (userId) {
      filters[filterIndex].value = userId;
    } else if (!userId) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_REMOVAL_INVOICES', payload: { filters } });
};

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_REMOVAL_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/invoices/users'
  }).then(({ data }) => dispatch({ type: 'GET_USERS_FOR_REMOVAL_INVOICES_SUCCESS', payload: data })).catch((error) => {
    notification.error({
      message: 'GET USERS FOR CUSTOMER INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_USERS_FOR_REMOVAL_INVOICES_FAILED' });
  });
};

export const getRemovalInvoices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().removalInvoices.pagination;
  const { filters, sortOptions } = getState().removalInvoices;
  dispatch({ type: 'GET_REMOVAL_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/fba_removal_shipments/removals',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_REMOVAL_INVOICES_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET REMOVAL INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_REMOVAL_INVOICES_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_REMOVAL_INVOICES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_REMOVAL_INVOICES', payload: { pageSize } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().customerInvoices;

  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: 'contains',
        value: keyword
      });
    }
  } else {
    if (keyword) {
      filters[filterIndex].value = keyword;
    } else {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_REMOVAL_INVOICES', payload: { filters } });
};

export const setApprovalStatusFilter = (status) => (dispatch, getState) => {
  const { filters } = getState().customerInvoices;
  const filterIndex = findIndex(filters, { field: 'pending_approval' });
  if (filterIndex === -1) {
    if (status === true || status === false) {
      filters.push({
        field: 'pending_approval',
        value: status
      });
    }
  } else {
    if (status === true || status === false) {
      filters[filterIndex].value = status;
    } else {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_REMOVAL_INVOICES', payload: { filters } });
};

export const setGridFilters = (gridfilters) => (dispatch) => {
  dispatch({ type: 'SET_FILTERS_REMOVAL_INVOICES', payload: { filters: gridfilters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_REMOVAL_INVOICES', payload: { sortOptions } });
};

export const downloadInvoice = (invoiceId) => (dispatch) => {
  dispatch({ type: 'DOWNLOAD_REMOVAL_INVOICE_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/invoices/${invoiceId}`
  }).then(({ data }) => {
    const { shipment_invoice, shipment_invoice_items } = data;

    downloadCustomerInvoice({
      invoice: shipment_invoice,
      invoiceItems: shipment_invoice_items,
      chargeList: shipment_invoice.preparation_charges || []
    });

    return dispatch({ type: 'DOWNLOAD_REMOVAL_INVOICE_SUCCESS' });
  }).catch((error) => {
    notification.error({
      placement: 'bottomRight',
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'DOWNLOAD_REMOVAL_INVOICE_FAILED' });
  });
};

export const calculateTotalBalance = (invoiceId) => (dispatch) => {
  dispatch({ type: 'CALCULATE_TOTAL_BALANCE_FOR_REMOVAL_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/invoices/${invoiceId}`
  }).then(({ data }) => {
    const { status } = data;

    if (status === 200) {
      const { shipment_invoice, shipment_invoice_items } = data;

      const totalBalanceToCharge = calculateTotalAmount({
        invoice: shipment_invoice,
        invoiceItems: shipment_invoice_items,
        chargeList: shipment_invoice.preparation_charges || []
      });
      if (totalBalanceToCharge || totalBalanceToCharge >= 0) {
        return dispatch({ type: 'CALCULATE_TOTAL_BALANCE_FOR_REMOVAL_INVOICES_SUCCESS', payload: totalBalanceToCharge });
      }
      notification.warning({
        message: 'Create Charge',
        description: 'Invoice has amount of zero',
        top: 65
      });
      return dispatch({ type: 'CALCULATE_TOTAL_BALANCE_FOR_REMOVAL_INVOICES_FAILED' });
    }
    notification.warning({
      message: 'Get Invoice',
      description: `Could not get shipment invoice items for invoiceID ${invoiceId}`,
      top: 65
    });
    return dispatch({ type: 'CALCULATE_TOTAL_BALANCE_FOR_REMOVAL_INVOICES_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CALCULATE_TOTAL_BALANCE_FOR_REMOVAL_INVOICES_FAILED' });
  });
};

export const clearChargingAmount = () => (dispatch) => {
  dispatch({ type: 'CLEAR_CHARGING_AMOUNT_FOR_REMOVAL_INVOICES' });
};

export const confirmPayment = (amount, userId) => (dispatch) => {
  dispatch({ type: 'CONFIRM_PAYMENT_FOR_REMOVAL_INVOICES_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/charges/create_charge',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      amount,
      id: userId
    }
  }).then(({ data }) => {
    const { success, error } = data;
    if (success) {
      notification.success({
        message: 'CONFIRM PAYMENT',
        description: 'payment successful!',
        top: 65
      });
      return dispatch({ type: 'CONFIRM_PAYMENT_FOR_REMOVAL_INVOICES_SUCCESS', success });
    }
    notification.warning({
      message: 'CONFIRM PAYMENT',
      description: error,
      top: 65
    });

    return dispatch({ type: 'CONFIRM_PAYMENT_FOR_REMOVAL_INVOICES_FAILED', success });
  }).catch((error) => {
    notification.error({
      message: 'CONFIRM PAYMENT',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CONFIRM_PAYMENT_FOR_REMOVAL_INVOICES_FAILED' });
  });
};
