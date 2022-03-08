import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import moment from 'moment';
import { findIndex, isEmpty } from 'lodash';
import { notification } from 'antd';
import ErrorCorrectionLevel from '@zxing/library/esm/core/qrcode/decoder/ErrorCorrectionLevel';

export const getCombinedOrders = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().combinedOrders.pagination;
  const { filters, sortOptions } = getState().combinedOrders;
  dispatch({ type: 'GET_COMBINED_ORDERS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/purchase_orders/stats_by_order_id',
    params: {
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => dispatch({ type: 'GET_COMBINED_ORDERS_SUCCESS', payload: data })).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET COMBINED ORDERS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_COMBINED_ORDERS_FAILED' });
  });
};

export const getUserCards = ({ userId }) => (dispatch) => {
  dispatch({ type: 'GET_USER_CARDS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/distro_charges/list_cards?user_id=${userId}`
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      const { cards } = data;
      return dispatch({ type: 'GET_USER_CARDS_SUCCESS', payload: cards.data });
    }
    return dispatch({ type: 'GET_USER_CARDS_FAILED' });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET USER CARDS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USER_CARDS_FAILED' });
  });
};

export const getUserCardsAndBanks = ({ userId }) => (dispatch) => {
  dispatch({ type: 'GET_USER_CARDS_AND_BANKS_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/distro_charges/list_cards_and_banks?user_id=${userId}`
  }).then(({ data }) => {
    const { cards, banks } = data || {};
    // return dispatch({ type: 'GET_USER_CARDS_AND_BANKS_SUCCESS', payload: [...cards, ...banks] });
    return dispatch({ type: 'GET_USER_CARDS_AND_BANKS_SUCCESS', payload: banks });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET USER CARDS & BANKS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USER_CARDS_AND_BANKS_FAILED' });
  });
};

export const emailClientToChargePayment = ({ user_id, po_id }) => (dispatch) => {
  dispatch({ type: 'EMAIL_CHARGE_LINK_REQUEST' });

  return axios({
    method: 'post',
    url: `/api/v2/purchase_orders/email_charge_link`,
    params: {
      user_id,
      po_id
    }
  }).then(({ data }) => {
    const { success, message } = data || {};
    if (success) {
      notification.success({
        message: 'EMAIL CHARGE LINK',
        description: message || 'Email sent to the client successfully !!',
        top: 65
      });
      return dispatch({ type: 'EMAIL_CHARGE_LINK_SUCCESS' });
    }
    else {
      notification.error({
        message: 'EMAIL CHARGE LINK',
        description: 'Something went wrong !!',
        top: 65
      });
      return dispatch({ type: 'EMAIL_CHARGE_LINK_FAILED' });
    }
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'EMAIL CHARGE LINK',
      description: error.message || 'Something went wrong !!',
      top: 65
    });
    return dispatch({ type: 'EMAIL_CHARGE_LINK_FAILED' });
  });
};

export const getCreditSummary = ({ userId }) => (dispatch) => {
  dispatch({ type: 'GET_CREDIT_SUMMARY_REQUEST' });

  return axios({
    method: 'GET',
    url: `/api/v2/users/${userId}/credit_summary`
  }).then(({ data }) => {
    const { status } = data;
    if (status) {
      const { summary_data: creditSummaryData } = data;
      return dispatch({ type: 'GET_CREDIT_SUMMARY_SUCCESS', payload: creditSummaryData });
    }
    return dispatch({ type: 'GET_CREDIT_SUMMARY_FAILED' });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET CREDIT SUMMARY',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_CREDIT_SUMMARY_FAILED' });
  });
};

export const UploadInvoice = (invoice, fileName, contentType) => (dispatch) => {
  dispatch({ type: 'UPLOAD_VENDOR_FILE_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/pos/presiged_url',
    params: {
      file_name: fileName,
      content_type: contentType
    }
  }).then(({ data }) => {
    const { url } = data;
    const signedRequest = url;
    const options = {
      headers: {
        'Content-Type': 'application/pdf'
      }
    };
    return axios.put(signedRequest, invoice, options)
      .then(() => dispatch({ type: 'UPLOAD_VENDOR_FILE_SUCCESS', payload: url }));
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      top: 65,
      message: 'UPLOAD VENDOR FILE',
      description: 'Unable to upload vendor PDF on S3'
    });
    dispatch({ type: 'UPLOAD_VENDOR_FILE_FAILED' });
  });
};

export const saveVendorFile = (orderId, fileName) => (dispatch) => {
  dispatch({ type: 'SAVE_VENDOR_FILE_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/pending_po_indices/upload_invoice',
    params: {
      order_id: orderId,
      file_url: `https://s3.us-west-1.amazonaws.com/fba.support-dev/${fileName}`
    }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      const { order_invoice: orderInvoice } = data;
      notification.success({
        top: 65,
        message: 'SAVE VENDOR PDF',
        description: message
      });
      return dispatch({ type: 'SAVE_VENDOR_FILE_SUCCESS', payload: orderInvoice });
    }
    notification.warning({
      top: 65,
      message: 'SAVE VENDOR PDF',
      description: message
    });
    return dispatch({ type: 'SAVE_VENDOR_FILE_FAILED' });
  }).catch((error) => {
    notification.error({
      top: 65,
      message: 'SAVE VENDOR PDF',
      description: error.message
    });
    dispatch({ type: 'SAVE_VENDOR_FILE_FAILED' });
  });
};

export const revertDisAbledButton = () => (dispatch) => {
  dispatch({ type: 'REVERT_DISABLE_BUTTON' })
}

export const approveInvoice = (pendingPoIndexId, warehouse_received_cost_in_units) => (dispatch) => {
  dispatch({ type: 'APPROVE_INVOICE_COMBINED_ORDERS_REQUEST' });
  return axios({
    method: 'put',
    url: `/api/v2/pending_po_indices/${pendingPoIndexId}`,
    params: {
      pending_po_index: {
        invoice_approved_at: moment().toDate(),
      },
      new_received_amount: warehouse_received_cost_in_units
    }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      const { ppoi_data: poData, order_data: orderData } = data;
      notification.success({
        top: 65,
        message: 'APPROVE INVOICE',
        description: 'Invoice approved successfully !!'
      });
      return dispatch({ type: 'APPROVE_INVOICE_COMBINED_ORDERS_SUCCESS', payload: { poData, orderData } });
    }
    notification.warning({
      top: 65,
      message: 'APPROVE INVOICE',
      description: message
    });
    return dispatch({ type: 'APPROVE_INVOICE_COMBINED_ORDERS_FAILED' });
  }).catch((error) => {
    notification.error({
      top: 65,
      message: 'APPROVE INVOICE',
      description: error.message
    });
    dispatch({ type: 'APPROVE_INVOICE_COMBINED_ORDERS_FAILED' });
  });
};

export const saveApprovedInvoiceUrl = ({ url, pendingPoIndexId, invoice_urls = [] }) => (dispatch) => {

  const { presignedUrl } = url || {};
  dispatch({ type: 'SAVE_APPROVED_INVOICE_COMBINED_ORDERS_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/pending_po_indices/${pendingPoIndexId}/add_invoice_url`,
    data: {
      file_link: presignedUrl
    }
  }).then(({ data }) => {
    const { success, message } = data || {}
    if (success) {
      return dispatch({ type: 'SAVE_APPROVED_INVOICE_COMBINED_ORDERS_SUCCESS' })
    } else {
      notification.error({
        top: 65,
        message: 'SAVE INVOICE',
        description: message || 'Save Invoice Failed'
      });
      return dispatch({ type: 'SAVE_APPROVED_INVOICE_COMBINED_ORDERS_FAILED' });
    }
  }).catch((error) => {

    notification.error({
      top: 65,
      message: 'SAVE INVOICE',
      description: error.message || 'Save Invoice Failed'
    });
    return dispatch({ type: 'SAVE_APPROVED_INVOICE_COMBINED_ORDERS_FAILED' });
  })
}

export const sendEmailForSalesConfirmation = (
  pendingPoIndexId, invoicePdf, emailAttachmentName
) => (dispatch) => {
  dispatch({ type: 'SEND_EMAIL_INVOICE_PDF_REQUESTS' });

  const byteString = atob(invoicePdf.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);

  for (let i = 0; i < byteString.length; i += 1) {
    ia[i] = byteString.charCodeAt(i);
  }
  const blob = new Blob([ia], {
    type: 'application/pdf'
  });

  const data = new FormData();
  data.append('file', blob, emailAttachmentName);
  return axios({
    method: 'post',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    url: `/api/v2/pending_po_indices/${pendingPoIndexId}/send_invoice_confirmation_email`,
    data
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      const { message, pending_po_index: pendingPoIndex } = data;
      notification.success({
        message: 'SEND EMAIL FOR SALES CONFIRMATION',
        description: message,
        top: 65,
        duration: 5
      });
      return dispatch({ type: 'SEND_EMAIL_INVOICE_PDF_SUCCESS', payload: pendingPoIndex });
    }
    notification.warning({
      message: 'SEND EMAIL',
      description: 'Email could not be sent !',
      top: 65,
      duration: 4
    });
    return dispatch({ type: 'SEND_EMAIL_INVOICE_PDF_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'SEND EMAIL',
      description: error.message,
      top: 65,
      duration: 4
    });
    return dispatch({ type: 'SEND_EMAIL_INVOICE_PDF_FAILED' });
  });
};

export const deletePurhcaseOrder = (poIndexId) => (dispatch, getState) => {
  const { pendingPoStats } = getState().combinedOrders;
  dispatch({ type: 'DELETE_PURHCASE_ORDER_SUBGRID_REQUESTS' });

  return axios({
    method: 'delete',
    url: `/api/v2/pending_po_indices/${poIndexId}/remove_ppoi_from_order_id`
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      const { message, order_data: orderData } = data;
      notification.success({
        message: 'DELETE PURCHASE ORDER',
        description: message,
        top: 65,
        duration: 5
      });
      const updatedPendingPoStats = pendingPoStats
        .filter(({ pending_po_index_id: pendingPoIndexId }) => pendingPoIndexId !== poIndexId);
      return dispatch({ type: 'DELETE_PURHCASE_ORDER_SUBGRID_SUCCESS', payload: { orderData, updatedPendingPoStats } });
    }

    notification.warning({
      message: 'DELETE PURCHASE ORDER',
      description: data.message || 'PO could not be deleted',
      top: 65,
      duration: 4
    });
    return dispatch({ type: 'DELETE_PURHCASE_ORDER_SUBGRID_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'DELETE PURCHASE ORDER',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'DELETE_PURHCASE_ORDER_SUBGRID_FAILED' });
  });
};

export const getUniqueAsinsWithDistroCosts = (orderId) => (dispatch) => {
  dispatch({ type: 'GET_UNIQUE_ASINS_REQUESTS' });

  return axios({
    method: 'get',
    url: `/api/v2/purchase_orders/cost_by_order_id?order_id=${orderId}`
  }).then(({ data }) => dispatch({ type: 'GET_UNIQUE_ASINS_SUCCESS', payload: data })).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET UNIQUE ASINS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_UNIQUE_ASINS_FAILED' });
  });
};

export const updatePendingPoIndices = ({ id, updateObj, changeWarehouse = null }) => (dispatch) => {
  dispatch({ type: 'UPDATE_PENDING_PO_INDICES_COMBINED_ORDERS_REQUEST' });
  const pending_po_index = updateObj;
  return axios({
    method: 'put',
    url: `/api/v2/pending_po_indices/${id}`,
    params: {
      id,
      pending_po_index,
      change_warehouse: changeWarehouse
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      return dispatch({ type: 'UPDATE_PENDING_PO_INDICES_COMBINED_ORDERS_SUCCESS', payload: data });
    }
    const { message } = data;
    notification.warning({
      message: 'UPDATE PENDING PO INDICES',
      description: message,
      top: 65
    });
    return dispatch({ type: 'UPDATE_PENDING_PO_INDICES_COMBINED_ORDERS_FAILED' });
  }).catch((error) => {
    const errorMessage = error && error.response && error.response.data && error.response.data.message ? error.response.data.message : error.message;
    notification.error({
      message: 'UPDATE PENDING PO FAILED',
      description: errorMessage,
      top: 65
    });

    dispatch({ type: 'UPDATE_PENDING_PO_INDICES_COMBINED_ORDERS_FAILED' });
    return Promise.reject();
  });
};

export const addNewCard = ({ userId, token }) => (dispatch) => {
  dispatch({ type: 'ADD_NEW_CARD_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/distro_charges/add_card',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      token,
      user_id: userId
    }
  }).then(({ data }) => {
    const { success, error, user } = data;
    if (success) {
      notification.success({
        message: 'Add New Card',
        description: 'Card Added successfully !',
        top: 65,
        duration: 4
      });
      return dispatch({ type: 'ADD_NEW_CARD_SUCCESS', payload: { success, user } });
    }
    notification.error({
      message: 'Add New Card',
      description: error,
      top: 65,
      duration: 4
    });
    return dispatch({ type: 'ADD_NEW_CARD_FAILED', success });
  }).catch((error) => {
    notification.error({
      message: 'Add New Card',
      description: error.message,
      top: 65,
      duration: 4
    });
    return dispatch({ type: 'ADD_NEW_CARD_FAILED' });
  });
};

export const confirmPayment = ({ amount, pendingPoIndexId, cardId, source_type, with_order_data }) => (dispatch) => {
  dispatch({ type: 'CONFIRM_PAYMENT_COMBINED_ORDER_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/distro_charges/create_charge',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      amount,
      pending_po_index_id: pendingPoIndexId,
      source: cardId,
      source_type,
      with_order_data
    }
  }).then(({ data }) => {
    const {
      success,
      message,
      charge,
      pending_po_index: pendingPoIndex,
      order_data: orderData
    } = data;
    if (success) {
      let notiMessage = 'Payment successful !';
      if (charge && charge.status === 'pending') {
        notiMessage = 'Payment requested successfully !!';
      }

      notification.success({
        message: 'Charge Invoice',
        description: notiMessage,
        top: 65,
        duration: 4
      });
      return dispatch({ type: 'CONFIRM_PAYMENT_COMBINED_ORDER_SUCCESS', payload: { success, pendingPoIndex, orderData } });
    }

    notification.warning({
      message: 'Charge Invoice',
      description: message,
      top: 65,
      duration: 4
    });

    return dispatch({ type: 'CONFIRM_PAYMENT_COMBINED_ORDER_FAILED', payload: { success, pendingPoIndex } });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'Charge Invoice',
        description: data.message,
        top: 65,
        duration: 4
      });
      return dispatch({ type: 'CONFIRM_PAYMENT_COMBINED_ORDER_FAILED', success: false });
    }
    notification.error({
      message: 'Charge Invoice',
      description: error.message,
      top: 65,
      duration: 4
    });
    return dispatch({ type: 'CONFIRM_PAYMENT_COMBINED_ORDER_FAILED', success: false });
  });
};

export const markInvoiceAsCharged = ({
  amount,
  pendingPoIndexId,
  credit,
  source,
  note
}) => (dispatch) => {
  dispatch({ type: 'MARK_AS_INVOICE_CHARGED_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/distro_charges/mark_as_charged',
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    data: {
      amount,
      pending_po_index_id: pendingPoIndexId,
      credit,
      source,
      note
    }
  }).then(({ data }) => {
    const {
      success,
      pending_po_index: pendingPoIndex,
      order_data: orderData
    } = data;
    if (success) {

      notification.success({
        message: 'Mark Invoice as Charged',
        description: 'Invoice Marked as Charged successfully!',
        top: 65,
        duration: 4
      });
      return dispatch({ type: 'MARK_AS_INVOICE_CHARGED_SUCCESS', payload: { success, pendingPoIndex, orderData } });
    }

    notification.warning({
      message: 'Mark Invoice as Charged',
      description: 'Invoice could not be Marked as Charged!',
      top: 65,
      duration: 4
    });

    return dispatch({ type: 'MARK_AS_INVOICE_CHARGED_FAILED', payload: { success } });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'Mark Invoice as Charged',
        description: data.message,
        top: 65,
        duration: 4
      });
      return dispatch({ type: 'MARK_AS_INVOICE_CHARGED_FAILED', success: false });
    }
    notification.error({
      message: 'Mark Invoice as Charged',
      description: error.message,
      top: 65,
      duration: 4
    });
    return dispatch({ type: 'MARK_AS_INVOICE_CHARGED_FAILED', success: false });
  });
};

export const confirmCreditPayment = ({
  amount,
  userId,
  pendingPoIndexId,
  warehouseReceivedCostInUnits
}) => (dispatch) => {
  dispatch({ type: 'CONFIRM_CREDIT_PAYMENT_COMBINED_ORDER_REQUEST' });
  return axios({
    method: 'put',
    url: `/api/v2/users/${userId}/add_credit`,
    headers: {
      'X-CSRF-Token': ReactOnRails.authenticityToken()
    },
    params: {
      credit_amount: amount,
      pending_po_index_id: pendingPoIndexId,
      warehouse_received_cost_in_units: warehouseReceivedCostInUnits
    }
  }).then(({ data }) => {
    const {
      user,
      pending_po_index: pendingPoIndex,
      status,
      message
    } = data;
    if (status) {
      notification.success({
        message: 'Charge Credit Invoice',
        description: message,
        top: 65,
        duration: 4
      });
      return dispatch({ type: 'CONFIRM_CREDIT_PAYMENT_COMBINED_ORDER_SUCCESS', payload: { status, pendingPoIndex, user } });
    }

    notification.warning({
      message: 'Charge Credit Invoice',
      description: message,
      top: 65,
      duration: 4
    });

    return dispatch({ type: 'CONFIRM_CREDIT_PAYMENT_COMBINED_ORDER_FAILED', payload: { status } });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'Charge Credit Invoice',
        description: data.message,
        top: 65,
        duration: 4
      });
      return dispatch({ type: 'CONFIRM_CREDIT_PAYMENT_COMBINED_ORDER_FAILED', payload: { status: false } });
    }
    notification.error({
      message: 'Charge Credit Invoice',
      description: error.message,
      top: 65,
      duration: 4
    });
    return dispatch({ type: 'CONFIRM_CREDIT_PAYMENT_COMBINED_ORDER_FAILED', payload: { status: false } });
  });
};

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_COMBINED_ORDERS_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/users/all_users'
  }).then(({ data }) => dispatch({ type: 'GET_USERS_COMBINED_ORDERS_SUCCESS', payload: data })).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET USERS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USERS_COMBINED_ORDERS_FAILED' });
  });
};

export const attachMultiplePo = (poNames) => (dispatch) => {
  dispatch({ type: 'ATTACH_MULTIPLE_POS_REQUEST' });
  return axios({
    method: 'put',
    url: '/api/v2/purchase_orders/attach_pos_with_order_id',
    params: {
      po_names: poNames
    }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      notification.success({
        message: 'ATTACH PO',
        description: message,
        top: 65
      });
      return dispatch({ type: 'ATTACH_MULTIPLE_POS_SUCCESS' });
    }
    notification.warning({
      message: 'ATTACH PO',
      description: message,
      top: 65
    });
    return dispatch({ type: 'ATTACH_MULTIPLE_POS_FAILED' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};

    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'ATTACH PO',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'ATTACH_MULTIPLE_POS_FAILED' });
    }

    notification.error({
      message: 'ATTACH PO',
      description: error.message,
      top: 65
    });

    notification.error({
      message: 'ATTACH PO',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'ATTACH_MULTIPLE_POS_FAILED' });
  });
};

export const exportPoData = (orderId, isReconExcel) => (dispatch) => {
  dispatch({ type: 'EXPORT_DATA_AS_XLSX_REQUEST' });
  return axios({
    method: 'get',
    url: `/api/v2/purchase_orders/detail_by_vendorasin_of_order_id?order_id=${orderId}`
  }).then(({ data }) => {
    const { vendorasins } = data;
    if (vendorasins && vendorasins.length) {
      notification.success({
        top: 65,
        message: `EXPORT ${isReconExcel ? 'RECON DATA' : 'ORDER DATA'} AS XLSX`,
        description: 'File exported successfully !'
      });
      return dispatch({ type: 'EXPORT_DATA_AS_XLSX_SUCCESS', payload: vendorasins });
    }
    notification.warning({
      top: 65,
      message: `EXPORT ${isReconExcel ? 'RECON DATA' : 'ORDER DATA'}  AS XLSX`,
      description: 'File could not be exported successfully !'
    });
    return dispatch({ type: 'EXPORT_DATA_AS_XLSX_FAILED' });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      top: 65,
      message: `EXPORT ${isReconExcel ? 'RECON DATA' : 'ORDER DATA'}  AS XLSX`,
      description: error.message
    });
    dispatch({ type: 'EXPORT_DATA_AS_XLSX_FAILED' });
  });
};

export const getStatsByOrderId = (po_id, title = '') => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().combinedOrders.pagination;
  const { filters, sortOptions } = getState().combinedOrders;

  dispatch({ type: 'GET_STATS_BY_ORDER_ID_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/purchase_orders/stats_by_order_id_ppoi_based',
    params: {
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      },
      // po_id
    }
  }).then(({ data }) => {
    // if (filters.filter((obj) => obj.value == title).length > 0 || po_id) {
    if (filters.filter((obj) => obj.value == title).length > 0) {
      return dispatch({ type: 'GET_STATS_BY_ORDER_ID_SUCCESS_WITHOUT_SAVE', payload: data });
    } else {
      return dispatch({ type: 'GET_STATS_BY_ORDER_ID_SUCCESS', payload: data });
    }
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET PENDING PO',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_STATS_BY_ORDER_ID_FAILED' });
  });
};

export const updateDistroCost = ({ id, distroCost }) => (dispatch) => {
  dispatch({ type: 'UPDATE_DISTRO_COST_REQUEST' });
  return axios({
    method: 'put',
    url: `/api/v2/pending_pos/${id}`,
    params: {
      pending_po: {
        distro_cost: distroCost
      }
    }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      const { pending_po } = data;
      notification.success({
        message: 'UPDATE DISTRO COST',
        description: message || 'Distro Cost Updated',
        top: 65,
        duration: 5
      });
      return dispatch({ type: 'UPDATE_DISTRO_COST_SUCCESS', payload: pending_po });
    }

    notification.warning({
      message: 'UPDATE DISTRO COST',
      description: message || 'Failed To Update Distro Cost',
      top: 65,
      duration: 5
    });
    return dispatch({ type: 'UPDATE_DISTRO_COST_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE DISTRO COST',
      description: error.message,
      top: 65,
      duration: 5
    });
    return dispatch({ type: 'UPDATE_DISTRO_COST_FAILED' });
  });
};

export const setUserNameFilter = (userId) => (dispatch, getState) => {
  const { filters } = getState().combinedOrders;
  const filterIndex = findIndex(filters, { field: 'user_id' });
  if (filterIndex === -1) {
    if (userId) {
      filters.push({
        field: 'user_id',
        operator: '=',
        value: userId
      });
    }
  } else if (userId) {
    filters[filterIndex].value = userId;
  } else if (!userId) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_FOR_COMBINED_ORDERS', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().combinedOrders;
  const filterIndex = findIndex(filters, { field: 'keyword' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'keyword',
        operator: 'like',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_FOR_COMBINED_ORDERS', payload: { filters } });
};

export const setReAprovedFilterAction = (bool) => (dispatch, getState) => {
  const { filters } = getState().combinedOrders;
  const filterIndex = findIndex(filters, { field: 're_approved_invoices' });
  if (filterIndex === -1) {
    if (bool) {
      filters.push({
        field: 're_approved_invoices',
        operator: '=',
        value: bool
      });
    }
  } else if (bool) {
    filters[filterIndex].value = bool;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_FOR_COMBINED_ORDERS', payload: { filters } })
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_COMBINED_ORDERS', payload: { pageNumber } });
};

export const resetCards = (pageNumber) => (dispatch) => {
  dispatch({ type: 'RESET_CARDS', payload: { pageNumber } });
};

export const resetCreditSummaryData = () => (dispatch) => {
  dispatch({ type: 'RESET_CREDIT_SUMMARY_DATA' });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_COMBINED_ORDERS', payload: { pageSize } });
};

export const resetPendingPoAsins = () => (dispatch) => {
  dispatch({ type: 'RESET_UNIQUE_ASINS' });
};

export const updateVendorInvoiceAmountForOrder = ({ id, vendor_invoiced_amount }) => (dispatch) => {
  dispatch({ type: 'UPDATE_VENDOR_INVOICE_AMOUNT_REQUEST' });
  return axios({
    method: 'put',
    url: `/api/v2/order_invoices/${id}`,
    params: {
      order_invoice: {
        vendor_invoiced_amount
      }
    }
  }).then(({ data }) => {
    const { success, message } = data;
    if (success) {
      notification.success({
        message: 'UPDATE VENDOR INVOICE AMOUNT',
        description: message,
        top: 65
      });
      return dispatch({ type: 'UPDATE_VENDOR_INVOICE_AMOUNT_SUCCESS' });
    }
    notification.warning({
      message: 'UPDATE VENDOR INVOICE AMOUNT',
      description: message,
      top: 65
    });
    return dispatch({ type: 'UPDATE_VENDOR_INVOICE_AMOUNT_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE VENDOR INVOICE AMOUNT',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'UPDATE_VENDOR_INVOICE_AMOUNT_FAILED' });
  });
};

export const getApprovedData = (po_code, userId) => (dispatch, getState) => {

  dispatch({ type: 'GET_APPROVED_INVOICE_REQUEST' })
  return axios({
    method: 'GET',
    url: '/api/v2/pending_po_indices/items_after_approval',
    params: {
      po_code,
      user_id: userId
    }
  })
    .then(({ data }) => {
      return dispatch({ type: 'GET_APPROVED_INVOICE_SUCCESS', payload: data })
    })
    .catch((error) => {
      notification.error({
        message: 'UPDATE VENDOR INVOICE AMOUNT',
        description: error.message,
        top: 65
      });
      return dispatch({ type: 'GET_APPROVED_INVOICE_FAILED' })
    })
}

export const getInvoiceMissingOnS3 = () => (dispatch) => {
  dispatch({ type: 'GET_APPROVED_INVOICE_TESTING_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/items_before_approval`,
  }).then(({ data }) => {
    return dispatch({ type: 'GET_APPROVED_INVOICE_TESTING_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE VENDOR INVOICE AMOUNT',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_APPROVED_INVOICE_TESTING_FAILED' });
  })
}

export const addPendingPosToWorkOrder = (pending_po_index_id) => (dispatch) => {
  dispatch({ type: 'ADD_ITEMS_TO_WORK_ORDER_REQUEST' });
  return axios({
    method: 'POST',
    url: `/api/v2/purchase_orders/${pending_po_index_id}/add_items_to_work_order`,
  }).then(({ data }) => {
    const { success, message } = data || {};
    if (success) {
      notification.success({
        message: 'ADD ITEMS TO WORK ORDER',
        description: message || 'Items added successfull',
        top: 65
      });
      dispatch({ type: 'ADD_ITEMS_TO_WORK_ORDER_SUCCESS' })
    } else {
      notification.error({
        message: 'ADD ITEMS TO WORK ORDER',
        description: message || 'Failed to add items',
        top: 65
      });
      return dispatch({ type: 'ADD_ITEMS_TO_WORK_ORDER_FAILED' })
    }
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};
    notification.error({
      message: 'ADD ITEMS TO WORK ORDER',
      description: message || error.message || 'Failed to add items',
      top: 65
    });
    return dispatch({ type: 'ADD_ITEMS_TO_WORK_ORDER_FAILED' })
  })
}

export const updateVendorSkuDistroCost = (id, updateObj) => (dispatch) => {

  dispatch({ type: 'UPDATE_VENDOR_SKU_REQUEST' });

  return axios({
    method: 'put',
    url: `/api/v2/pending_pos/${id}`,
    params: {
      pending_po: updateObj
    }
  }).then(({ data }) => {
    const { success, message, pending_po } = data || {};

    if (success) {
      notification.success({
        message: 'VENDOR SKU',
        description: message || 'Updated Successfully',
        top: 65
      });
      dispatch({ type: 'UPDATE_VENDOR_SKU_SUCCESS' })
      return { pending_po }
    } else {
      notification.error({
        message: 'VENDOR SKU',
        description: message || 'Failed To Update',
        top: 65
      });

      return dispatch({ type: 'UPDATE_VENDOR_SKU_FAILED' })
    }

  }).catch((error) => {

    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'VENDOR SKU',
      description: message || error.message || 'Failed To Update',
      top: 65
    });

    return dispatch({ type: 'UPDATE_VENDOR_SKU_FAILED' })
  })
}

export const getPendingPos = (pending_po_index_id) => (dispatch) => {

  dispatch({ type: 'GET_PENDING_POS_REQUEST' })

  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/${pending_po_index_id}/pending_pos`
  }).then(({ data }) => {
    let disableAddToWorkOrderButton = false;
    const { status, message, pending_pos, pending_po_index } = data || {};
    if (status) {

      const validPendingPO = pending_pos.filter(({ available_quantity }) => available_quantity !== 0);
      validPendingPO.length > 0 ? disableAddToWorkOrderButton = false : disableAddToWorkOrderButton = true;

      return dispatch({ type: 'GET_PENDING_POS_SUCCESS', payload: { pending_po_index: pending_pos, disableAddToWorkOrderButton, pendingPoIndex: pending_po_index } })
    } else {
      notification.error({
        message: 'GET PENDING POS',
        description: message || 'Failed to fetch Pending POs',
        top: 65
      });
      return dispatch({ type: 'GET_PENDING_POS_FAILED' })
    }
  }).catch((error) => {
    notification.error({
      message: 'GET PENDING POS',
      description: error.message || 'Failed to fetch Pending POs',
      top: 65
    });
    return dispatch({ type: 'GET_PENDING_POS_FAILED' })
  })
}

export const getPaymentHistoryPoVise = (pending_po_index_id, selectPoUserId) => (dispatch) => {

  dispatch({ type: 'GET_PAYMENT_HISTORY_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/pending_po_indices/${pending_po_index_id}/payment_history`,
    params: {
      user_id: selectPoUserId ? selectPoUserId : null
    }
  }).then(({ data }) => {
    const { payment_history, success, message } = data || {}
    if (success) {
      dispatch({ type: 'GET_PAYMENT_HISTORY_SUCCESS', payload: { payment_history } })
    } else {
      notification.error({
        message: 'FETCHING PAYMENT HISTORY',
        description: message || 'Payment History Failed',
        top: 65
      });
      return dispatch({ type: 'GET_PAYMENT_HISTORY_FAILED' })
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING PAYMENT HISTORY',
      description: error.message || 'Payment History Failed',
      top: 65
    });
    return dispatch({ type: 'GET_PAYMENT_HISTORY_FAILED' })
  })
}

export const getCardAccessToken = ({ cardNumber, cvc, expiryMonth, expiryYear }) => (dispatch) => {
  dispatch({ type: 'CARD_ACCESS_TOKEN_REQUEST' });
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
        description: "Access token has been successfully fetched",
        top: 65
      });
      return dispatch({ type: 'CARD_ACCESS_TOKEN_SUCCESS', payload: { token: value } })
    }
    notification.error({
      message: 'GETTING TOKEN FAILED',
      description: 'Something went wrong !!',
      top: 65
    })
    return dispatch({ type: 'CARD_ACCESS_TOKEN_FAILED' })
  })
    .catch((error) => {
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
      return dispatch({ type: 'CARD_ACCESS_TOKEN_FAILED' })
    })
}

export const getRemainingReApprovedInvoices = () => (dispatch) => {

  dispatch({ type: 'GET_REAPPROVED_INVOICES_COUNT_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/purchase_orders/re_approve_invoices_count',
  }).then(({ data }) => {
    const { re_approved_invoice_count, success, message } = data || {};
    if (success) {
      return dispatch({ type: 'GET_REAPPROVED_INVOICES_COUNT_SUCCCESS', payload: { re_approved_invoice_count } })
    } else {
      notification.error({
        message: 'Re-Approved Invoices Count',
        description: message || 'Failed to get',
        top: 65
      })
      dispatch({ type: 'GET_REAPPROVED_INVOICES_COUNT_FAILED' })

    }
  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'Re-Approved Invoices Count',
      description: message || error.message || 'Failed to get',
      top: 65
    });

    dispatch({ type: 'GET_REAPPROVED_INVOICES_COUNT_FAILED' });
  })
}

export const getUsersList = () => (dispatch) => {
  dispatch({ type: 'COMBINED_ORDERS_FETCH_USERS_LIST_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/pending_po_indices/users',
  }).then(({ data }) => {
    const { users, success } = data || {};
    if (success) {
      return dispatch({ type: 'COMBINED_ORDERS_FETCH_USERS_LIST_SUCCESS', payload: { usersList: users } })
    }
    else {
      notification.error({
        message: 'GET USERS LIST',
        description: 'Something went wrong !!',
        top: 65
      });

      return dispatch({ type: 'COMBINED_ORDERS_FETCH_USERS_LIST_FAILED' });
    }
  }).catch((error) => {
    if (axios.isCancel(error)) return;

    notification.error({
      message: 'GET USERS LIST',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'COMBINED_ORDERS_FETCH_USERS_LIST_FAILED' });
  })
}

export const applyFilter = (keyword, field) => (dispatch, getState) => {
  const { filters } = getState().combinedOrders;
  const filterIndex = findIndex(filters, { field });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push(field === 'invoice_status' ? {
        field,
        value: keyword
      } : {
        field,
        operator: '=',
        value: keyword
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_FOR_DISTRO_PAGE', payload: { filters } });
}

export const getPaymentStatus = ({ pending_po_index_id }) => (dispatch) => {
  dispatch({ type: 'GET_PAYMENT_STATUS_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/distro_charges/payment_status',
    params: {
      pending_po_index_id
    }
  }).then(({ data }) => {
    const { charge, message, success } = data || {};
    if (success) {
      return dispatch({ type: 'GET_PAYMENT_STATUS_SUCCESS', payload: { ...charge, message } })
    }
    notification.error({
      message: 'GET PAYMENT STATUS',
      description: message || 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'GET_PAYMENT_STATUS_FAILED' });
  }).catch((error) => {
    if (axios.isCancel(error)) return;

    notification.error({
      message: 'GET PAYMENT STATUS',
      description: error.message || 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'GET_PAYMENT_STATUS_FAILED' });
  })
}

export const getDistributionDetails = ({ pending_po_index_id }) => (dispatch) => {
  dispatch({ type: 'GET_DISTRIBUTION_DETAILS_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/purchase_orders/distribution_details',
    params: {
      pending_po_index_id
    }
  }).then(({ data }) => {
    const { distribution } = data || {};
    return dispatch({ type: 'GET_DISTRIBUTION_DETAILS_SUCCESS', payload: { distribution } })
  }).catch((error) => {
    if (axios.isCancel(error)) return;

    notification.error({
      message: 'GET DISTRIBUTION DETAILS',
      description: error.message || 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'GET_DISTRIBUTION_DETAILS_FAILED' });
  })
}

export const getCreditDataList = () => (dispatch) => {
  dispatch({ type: 'GET_CREDIT_DATA_LIST_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/purchase_orders/credit_amount_summary'
  }).then(({ data }) => {
    const { success, credit_summary } = data || {};
    if (success) {
      return dispatch({ type: 'GET_CREDIT_DATA_LIST_SUCCESS', payload: { credit_summary } })
    }

    notification.error({
      message: 'GET CREDIT DATA LIST',
      description: 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'GET_CREDIT_DATA_LIST_FAILED' });
  }).catch((error) => {
    if (axios.isCancel(error)) return;

    notification.error({
      message: 'GET CREDIT DATA LIST',
      description: error.message || 'Failed To Fetch',
      top: 65
    });

    return dispatch({ type: 'GET_CREDIT_DATA_LIST_FAILED' });
  })
}
