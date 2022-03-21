import axios from 'axios';
import { findIndex, round } from 'lodash';
import { notification } from 'antd';
import { getCustomerInvoicePDF } from './utils/generatePDF';

const mapPayload = ({ shipment_invoice, shipment_invoice_items }) => {
  const payload = {
    invoice: shipment_invoice,
    invoiceItems: shipment_invoice_items
  };

  if (shipment_invoice.preparation_charges) {
    payload.chargeList = [...shipment_invoice.preparation_charges];
  }

  return payload;
}

export const getInvoice = () => (dispatch, getState) => {
  const { invoiceId } = getState().invoices;
  dispatch({ type: 'GET_INVOICE_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/invoices/${invoiceId}`
  }).then(({ data }) => {
    const { status } = data;

    if (status === 200) {
      const { shipment_invoice, shipment_invoice_items } = data;

      if (!shipment_invoice.approval_date) {
        const payload = mapPayload({ shipment_invoice, shipment_invoice_items });
        const { invoice } = payload || {};
        let estimatedShipping = shipment_invoice_items.reduce((a, b) => (a + b.pack_quantity), 0)
        if (invoice.shipping_handling_fee === 0) {
          estimatedShipping = (estimatedShipping * 0.3);
          estimatedShipping = round(estimatedShipping, 2).toFixed(2);
          payload.invoice = {
            ...payload.invoice,
            shipping_handling_fee: parseFloat(estimatedShipping)
          }
        }

        return dispatch({ type: 'GET_INVOICE_SUCCESS', payload, });
      }

      notification.error({
        message: 'Get Invoice',
        description: 'Approved invoice cannot be edited !',
        top: 65
      });
      window.open('/react/invoices', '_self');
      return dispatch({ type: 'GET_INVOICE_FAILED' });
    }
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

export const updateCostPriceOfInvoiceItem = ({ id, costPrice }) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_INVOICE_ITEM_COST_REQUEST' });

  const payload = { id, costPrice };

  return dispatch({ type: 'UPDATE_INVOICE_ITEM_COST_SUCCESS', payload });
};

export const updatePackQuantityOfInvoiceItem = ({ id, packQuantity, single }) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_INVOICE_ITEM_PACK_QUANTITY_REQUEST' });

  const payload = { id, packQuantity, single };

  return dispatch({ type: 'UPDATE_INVOICE_ITEM_PACK_QUANTITY_SUCCESS', payload });
};
export const updatePackCountOfInvoiceItem = ({ id, packCount, single }) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_INVOICE_ITEM_PACK_COUNT_REQUEST' });

  const payload = { id, packCount, single };

  return dispatch({ type: 'UPDATE_INVOICE_ITEM_PACK_COUNT_SUCCESS', payload });
};

export const updateIncludePrepFee = ({ id, IncludePrepFee }) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_PREP_FEE_REMOVE_REQUEST' });

  const payload = { id, IncludePrepFee };

  return dispatch({ type: 'UPDATE_PREP_FEE_REMOVE_SUCCESS', payload });
};

export const updateCostIncludedOfInvoiceItem = ({ id, includeCost }) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_INVOICE_ITEM_COST_INCLUDED_REQUEST' });

  const payload = { id, includeCost };

  return dispatch({ type: 'UPDATE_INVOICE_ITEM_COST_INCLUDED_SUCCESS', payload });
}

export const updateCharge = (charge) => (dispatch, getState) => {
  const payload = { charge };
  return dispatch({ type: 'UPDATE_CHARGE', payload });
};

export const addCharge = (charge) => (dispatch, getState) => {
  const payload = { charge };
  return dispatch({ type: 'ADD_CHARGE', payload });
}

export const removeCharge = (charge_type) => (dispatch, getState) => {
  const payload = { charge_type };
  return dispatch({ type: 'REMOVE_CHARGE', payload });
}

export const updateInvoice = () => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_INVOICE_REQUEST' });

  const { invoiceId, invoice, chargeList, toUpdateInvoiceItemIdList } = getState().invoices;
  let { invoiceItems } = getState().invoices;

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

  invoiceItems = invoiceItems.filter(({ id }) => (toUpdateInvoiceItemIdList.includes(id)));

  const shipment_invoice_items_attributes = invoiceItems.map(({ id, include_cost, pack_quantity, quantity_in_case, include_prep_fee, cost }) => {
    return {
      id,
      include_cost,
      pack_quantity,
      quantity_in_case,
      include_prep_fee,
      cost
    }
  });

  const shipment_invoice = {
    name: invoice.name,
    discount: invoice.discount,
    tax_rate: invoice.tax_rate,
    shipping_handling_fee: invoice.shipping_handling_fee,
    shipment_invoice_items_attributes,
    preparation_charges_attributes
  };

  return axios({
    method: 'post',
    url: `/api/v2/invoices/${invoiceId}/update_invoice`,
    data: {
      shipment_invoice
    }
  }).then(({ data }) => {
    notification['success']({
      placement: 'bottomRight',
      message: 'Update Invoice',
      description: 'Completed successfully !!',
      top: 65
    });

    return dispatch({ type: 'UPDATE_INVOICE_SUCCESS' });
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
  data.append('file', blob);

  axios({
    method: 'post',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    url: `/api/v2/invoices/${invoiceId}/email_invoice`,
    data
  }).then(({ data }) => {
    if (data.error) {
      notification['error']({
        placement: 'bottomRight',
        message: 'Email Invoice',
        description: data.error,
        top: 65
      });

      return dispatch({ type: 'EMAIL_INVOICE_FAILED' });
    }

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

export const updateInvoiceObj = (field, value) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_INVOICE_REQUEST' });

  const { invoiceId } = getState().invoices;

  const shipment_invoice = {
    [field]: value
  };

  return axios({
    method: 'patch',
    url: `/api/v2/invoices/${invoiceId}`,
    params: {
      shipment_invoice
    }
  }).then(({ data }) => {
    const { status } = data;
    if (status === 200) {
      const { shipment_invoice } = data;
      const payload = mapPayload({
        shipment_invoice,
        shipment_invoice_items: shipment_invoice.shipment_invoice_items
      });

      notification.success({
        message: 'UPDATE_INVOICE',
        description: 'Invoice updated successfully',
        top: 65
      });

      return dispatch({ type: 'GET_INVOICE_SUCCESS', payload });
    }

    notification.error({
      message: 'UPDATE_INVOICE',
      description: 'Invoice not updated successfully',
      top: 65
    });
    return dispatch({ type: 'UPDATE_INVOICE_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE_INVOICE',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_INVOICE_FAILED' });
  });
}

export const approveInvoice = (invoiceId, approval_date, { companyAddressObj, companyName, companyLogo }) => (dispatch, getState) => {
  dispatch({ type: 'APPROVE_INVOICE_REQUEST' });
  return axios({
    method: 'get',
    url: `/api/v2/invoices/${invoiceId}`
  }).then(({ data }) => {
    const { shipment_invoice, shipment_invoice_items } = data;

    let [doc, previewPDF, balanceDue] = getCustomerInvoicePDF({
      invoice: shipment_invoice,
      invoiceItems: shipment_invoice_items,
      chargeList: shipment_invoice.preparation_charges || [],
      companyAddressObj,
      companyName,
      companyLogo
    });

    if (shipment_invoice.current_default_source_bank === false) {
      balanceDue = ((balanceDue) / (1 + (3.5 * 0.01)));
      balanceDue = round(balanceDue, 2);
    } else {
      balanceDue = round(balanceDue, 2);
    }

    const byteString = atob(previewPDF.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);

    for (let i = 0; i < byteString.length; i += 1) {
      ia[i] = byteString.charCodeAt(i);
    }

    const blob = new Blob([ia], {
      type: 'application/pdf'
    });

    const dataG = new FormData();
    dataG.append('file', blob);
    return axios({
      method: 'post',
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      url: `/api/v2/invoices/${invoiceId}/approve?approval_date=${approval_date}&chargeable_total=${balanceDue}`,
      data: dataG
    }).then(({ data }) => {
      if (data.error) {
        notification['error']({
          placement: 'bottomRight',
          message: 'Approve Invoice',
          description: data.error,
          top: 65
        });

        return dispatch({ type: 'APPROVE_INVOICE_FAILED' });
      }

      const { shipment_invoice, shipment_invoice_items } = data;

      const payload = mapPayload({ shipment_invoice, shipment_invoice_items });
      return dispatch({ type: 'GET_INVOICE_SUCCESS', payload });
    }).catch((error) => {
      notification['error']({
        placement: 'bottomRight',
        message: 'Approve Invoice',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'APPROVE_INVOICE_FAILED' });
    });

  }).catch((error) => {
    notification['error']({
      placement: 'bottomRight',
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'APPROVE_INVOICE_FAILED' });
  });
};

export const unapproveInvoice = () => (dispatch, getState) => {
  dispatch({ type: 'UNAPPROVE_INVOICE_REQUEST' });

  const { invoiceId } = getState().invoices;

  return axios({
    method: 'post',
    url: `/api/v2/invoices/${invoiceId}/approve?approval_date=null`,
  }).then(({ data }) => {
    if (data.error) {
      notification['error']({
        placement: 'bottomRight',
        message: 'Un Approve Invoice',
        description: data.error,
        top: 65
      });

      return dispatch({ type: 'UNAPPROVE_INVOICE_FAILED' });
    }

    const { shipment_invoice, shipment_invoice_items } = data;

    const payload = mapPayload({ shipment_invoice, shipment_invoice_items });
    return dispatch({ type: 'GET_INVOICE_SUCCESS', payload });
  }).catch((error) => {
    notification['error']({
      placement: 'bottomRight',
      message: 'Un Approve Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UNAPPROVE_INVOICE_FAILED' });
  });
}