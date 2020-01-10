import axios from 'axios';
import { notification } from 'antd';
import { downloadCustomerInvoice } from '../utils/generatePDF';

export const getPendingPoIndices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().pendingPoIndices.pagination;
  const { filters, sortOptions } = getState().pendingPoIndices;
  dispatch({ type: 'GET_PENDING_PO_INDICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/invoices',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_PENDING_PO_INDICES_SUCCESS', payload: data })).catch((error) => {
    notification.error({
      message: 'GET PENDING PO INDICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_PENDING_PO_INDICES_FAILED' });
  });
};

export const downloadPurchaseOrderPDF = (invoiceId) => (dispatch) => {
  dispatch({ type: 'DOWNLOAD_PURCHASE_ORDER_REQUEST' });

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

    return dispatch({ type: 'DOWNLOAD_PURCHASE_ORDER_SUCCESS' });
  }).catch((error) => {
    notification.error({
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'DOWNLOAD_PURCHASE_ORDER_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PENDING_PO_INDICES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_PENDING_PO_INDICES', payload: { pageSize } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_PENDING_PO_INDICES', payload: { sortOptions } });
};
