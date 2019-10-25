import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

import { AGGREGATE_LIST, AGGREGATE_CHARGE_LIST } from '../constants/invoices';

export const getInvoice = (updateCharges) => (dispatch, getState) => {
  const { keyword, invoiceId } = getState().invoices;
  dispatch({ type: 'GET_INVOICE_REQUEST' });

  let filters_hash = {};
  if (keyword) {
    const filters = [];
    filters.push({
      field: 'keyword',
      value: keyword
    });

    filters_hash.filters = filters;
  }

  return axios({
    method: 'get',
    url: `/api/v2/invoices/${invoiceId}`,
    params: {
      filters_hash
    }
  }).then(({ data }) => {
    const { shipment_invoice, shipment_invoice_items } = data;
    const invoiceItems = shipment_invoice_items.filter(({ vendor_sku }) => (vendor_sku !== null));

    const payload = {
      invoice: shipment_invoice,
      invoiceItems
    };

    if (updateCharges) {
      const chargeList = [];
      AGGREGATE_LIST.forEach(({ name, key }) => {
        const quantity = shipment_invoice[key];
        const price = AGGREGATE_CHARGE_LIST[name];
        const total = (quantity || 0) * (price || 0);

        chargeList.push({
          _id: key,
          name,
          quantity,
          price,
          total
        });
      });

      payload.chargeList = chargeList;
    }


    return dispatch({ type: 'GET_INVOICE_SUCCESS', payload });
  }).catch((error) => {
    notification['error']({
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_INVOICE_FAILED' });
  });
};


export const updateCostPriceOfInvoiceItem = ({ vendorSku, costPrice }) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_INVOICE_ITEM_COST_REQUEST' });

  const payload = { vendorSku, costPrice };

  return dispatch({ type: 'UPDATE_INVOICE_ITEM_COST_SUCCESS', payload });
};

export const updatePackQuantityOfInvoiceItem = ({ vendorSku, packQuantity }) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_INVOICE_ITEM_PACK_QUANTITY_REQUEST' });

  const payload = { vendorSku, packQuantity };

  return dispatch({ type: 'UPDATE_INVOICE_ITEM_PACK_QUANTITY_SUCCESS', payload });
};

export const updateCostIncludedOfInvoiceItems = ({ vendorSkuList }) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_INVOICE_ITEMS_COST_INCLUDED_REQUEST' });

  const payload = { vendorSkuList };

  return dispatch({ type: 'UPDATE_INVOICE_ITEMS_COST_INCLUDED_SUCCESS', payload });
};

export const updateInvoiceData = (payload) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_INVOICE_DATA_REQUEST' });

  return dispatch({ type: 'UPDATE_INVOICE_DATA_SUCCESS', payload });
};

export const updateKeywordFilter = (keyword) => (dispatch, getState) => {
  const payload = { keyword };
  return dispatch({ type: 'UPDATE_KEYWORD_FILTER', payload });
}
