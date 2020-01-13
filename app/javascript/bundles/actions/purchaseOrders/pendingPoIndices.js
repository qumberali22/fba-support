import axios from 'axios';
import { notification } from 'antd';
import { downloadPurchaseOrderPDF } from '../utils/generatePDF';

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

export const downloadPurchaseOrder = (purchaseOrderId) => (dispatch) => {
  dispatch({ type: 'DOWNLOAD_PURCHASE_ORDER_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/invoices/${purchaseOrderId}`
  }).then(({ data }) => {
    const purchaseOrderItems = [
      { totalUnitBuy: 80, itemNo: 31243, productName: 'Carters - Unicorn Cuddle Plush', unitsCost: 43.4, subTotal: 542, caseUpc: '06787568654', totalCaseBuy: '112', itemUpc: '263456436345' },
      { totalUnitBuy: 432, itemNo: 54462, productName: 'hnewahjljkfn', unitsCost: 34.4, subTotal: 1245, caseUpc: '343547568', totalCaseBuy: '542', itemUpc: '8967567456453' },
      { totalUnitBuy: 12, itemNo: 98070, productName: 'gfdsjhgdfkhgkj hgkjfdhgksjhktr wekjhr239 - 42n klj', unitsCost: 76.4, subTotal: 542, caseUpc: '131231231231', totalCaseBuy: '132', itemUpc: '2654645645' },
      { totalUnitBuy: 5, itemNo: 123445, productName: 'newlands hero shama -23 32-', unitsCost: 12.4, subTotal: 8757, caseUpc: '7233468796', totalCaseBuy: '6745', itemUpc: '987965574' },
      { totalUnitBuy: 76, itemNo: 766787, productName: 'Carters -gdfgdfgdfg gfdgdfgd gf', unitsCost: 67.4, subTotal: 54, caseUpc: '131231231231', totalCaseBuy: '488', itemUpc: '7657675637' }
    ];
    const orderInformation = {
      name: 'Kids Preferred_0006',
      vendor: 'Kids Preferred',
      date: '2019-10-31T16:02:16.000Z',
      shipFrom: '36-16 29th street Long Island City NY 11106',
      shipTo: '36-16 29th street Long Island City NY 11106',
      account: 'VISA'
    };

    downloadPurchaseOrderPDF({
      orderInformation,
      orderLineItems: purchaseOrderItems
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
