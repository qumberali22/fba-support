import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

import { AGGREGATE_LIST, AGGREGATE_CHARGE_LIST } from '../constants/invoices';

export const getInvoice = () => (dispatch, getState) => {
  const { invoiceId } = getState().invoices;
  dispatch({ type: 'GET_INVOICE_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/invoices/${invoiceId}`
  }).then(({ data }) => {
    const { shipment_invoice, shipment_invoice_items } = data;

    const invoiceItems = shipment_invoice_items.filter(({ vendor_sku }) => (vendor_sku !== null));

    const payload = {
      invoice: shipment_invoice,
      invoiceItems
    };

    if (shipment_invoice.preparation_charges) {
      payload.chargeList = [...shipment_invoice.preparation_charges];
    }

    return dispatch({ type: 'GET_INVOICE_SUCCESS', payload });
  }).catch((error) => {
    notification['error']({
      placement: 'bottomRight',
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

export const updateCharge = (charge) => (dispatch, getState) => {
  const payload = { charge };
  return dispatch({ type: 'UPDATE_CHARGE', payload });
};

export const addCharge = (charge) => (dispatch, getState) => {
  const payload = { charge };
  return dispatch({ type: 'ADD_CHARGE', payload });
}

export const removeCharge = (charge_type) => (dispatch, getState) => {
  const payload = { charge_type };
  return dispatch({ type: 'REMOVE_CHARGE', payload });
}

export const updateInvoice = () => (dispatch, getState) => {
  const { invoiceId, invoice, invoiceItems, chargeList } = getState().invoices;

  const preparation_charges_attributes = invoice.preparation_charges.map((charge) => {
    const index = findIndex(chargeList, { id: charge.id });

    if (index === -1) {
      return {
        ...charge,
        _destroy: true
      };
    }

    return chargeList[index];
  });

  chargeList.filter(({ id }) => (!id)).forEach((charge) => {
    preparation_charges_attributes.push(charge);
  });

  const shipment_invoice_items_attributes = invoiceItems.map(({ id, include_cost, pack_quantity, cost }) => {
    return {
      id,
      include_cost,
      pack_quantity,
      cost
    }
  });

  const shipment_invoice = {
    name: invoice.name,
    discount: invoice.discount,
    tax_rate: invoice.tax_rate,
    shipment_invoice_items_attributes,
    preparation_charges_attributes
  };

  return axios({
    method: 'put',
    url: `/api/v2/invoices/${invoiceId}`,
    params: {
      shipment_invoice
    }
  }).then(({ data }) => {
    const { shipment_invoice } = data;
    const { shipment_invoice_items, preparation_charges } = shipment_invoice;

    const invoiceItems = shipment_invoice_items.filter(({ vendor_sku }) => (vendor_sku !== null));

    const payload = {
      invoice: shipment_invoice,
      invoiceItems
    };

    if (preparation_charges) {
      payload.chargeList = [...preparation_charges];
    }

    notification['success']({
      placement: 'bottomRight',
      message: 'Update Invoice',
      description: 'Completed successfully !!',
      top: 65
    });

    return dispatch({ type: 'UPDATE_INVOICE_SUCCESS', payload });
  }).catch((error) => {
    notification['error']({
      placement: 'bottomRight',
      message: 'Update Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_INVOICE_FAILED' });
  });
}

export const updateInvoiceData = (payload) => (dispatch, getState) => {
  return dispatch({ type: 'UPDATE_INVOICE_LOCAL_SUCCESS', payload });
}

export const sendEmail = (base64Pdf) => (dispatch, getState) => {
  dispatch({ type: 'EMAIL_INVOICE_REQUEST' });

  const { invoiceId, invoice } = getState().invoices;

  const byteString = atob(base64Pdf.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);

  for (let i = 0; i < byteString.length; i += 1) {
    ia[i] = byteString.charCodeAt(i);
  }

  const blob = new Blob([ia], {
    type: 'application/pdf'
  });

  const data = new FormData();
  data.append(invoice.name, blob);

  axios({
    method: 'post',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    url: `/api/v2/invoices/${invoiceId}/email_invoice`,
    data
  }).then(({ data }) => {
    return dispatch({ type: 'EMAIL_INVOICE_SUCCESS' });
  }).catch((error) => {
    notification['error']({
      placement: 'bottomRight',
      message: 'Email Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'EMAIL_INVOICE_FAILED' });
  });
}
