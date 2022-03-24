import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find, isEmpty, round } from 'lodash';
import { notification } from 'antd';
import { downloadCustomerInvoice, getCustomerInvoicePDF, calculateTotalAmount } from './utils/generatePDF';

export const clearUpdatedRow = () => (dispatch) => {
  dispatch({ type: 'CLEAR_UPDATED_ROW_FOR_INVOICE' });
}

export const updateInvoice = (id, field, value) => (dispatch, getState) => {
  dispatch({ type: 'CUSTOMER_INVOICES_UPDATE_INVOICE_REQUEST' });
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
      return dispatch({ type: 'CUSTOMER_INVOICES_UPDATE_INVOICE_SUCCESS', payload: shipment_invoice });
    }
    notification.error({
      message: 'UPDATE_INVOICE',
      description: 'Invoice not updated successfully',
      top: 65
    });
    return dispatch({ type: 'CUSTOMER_INVOICES_UPDATE_INVOICE_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE_INVOICE',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CUSTOMER_INVOICES_UPDATE_INVOICE_FAILED' });
  });
}

export const setCityFilter = (city) => (dispatch, getState) => {
  const { filters } = getState().customerInvoices;
  const filterIndex = findIndex(filters, { field: 'city' });
  if (filterIndex === -1) {
    if (city) {
      filters.push({
        field: 'city',
        operator: 'in',
        value: city
      });
    }
  } else {
    if (city) {
      filters[filterIndex].value = city;
    } else if (!city) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_CUSTOMER_INVOICES', payload: { filters } });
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

  dispatch({ type: 'SET_FILTERS_CUSTOMER_INVOICES', payload: { filters } });
}

export const getUsers = () => (dispatch, getState) => {
  dispatch({ type: 'GET_USERS_FOR_CUSTOMER_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/invoices/users'
  }).then(({ data }) => {
    return dispatch({ type: 'GET_USERS_FOR_CUSTOMER_INVOICES_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET USERS FOR CUSTOMER INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_USERS_FOR_CUSTOMER_INVOICES_FAILED' });
  });
}

export const getCustomerInvoices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().customerInvoices.pagination;
  const { filters, sortOptions } = getState().customerInvoices;
  dispatch({ type: 'GET_CUSTOMER_INVOICES_REQUEST' });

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
  }).then(({ data }) => {
    return dispatch({ type: 'GET_CUSTOMER_INVOICES_SUCCESS', payload: data });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET CUSTOMER INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_CUSTOMER_INVOICES_FAILED' });
  });
};

export const fetchCityNames = () => (dispatch) => {
  dispatch({ type: 'GET_CITY_NAMES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/invoices/cities'
  }).then(({ data }) => {
    const { message, cities } = data;
    return dispatch({ type: 'GET_CITY_NAMES_SUCCESS', payload: cities });
  }).catch((error) => {
    notification['error']({
      message: 'FetchCityNames',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_CITY_NAMES_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_CUSTOMER_INVOICES', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_CUSTOMER_INVOICES', payload: { pageSize } });
}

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

  dispatch({ type: 'SET_FILTERS_CUSTOMER_INVOICES', payload: { filters } });
}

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

  dispatch({ type: 'SET_FILTERS_CUSTOMER_INVOICES', payload: { filters } });
}

export const setGridFilters = (gridfilters) => (dispatch, getState) => {
  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters: gridfilters } });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_CUSTOMER_INVOICES', payload: { sortOptions } });
}

export const downloadInvoice = (invoiceId, { companyAddressObj, companyName, companyLogo }) => (dispatch, getState) => {
  dispatch({ type: 'CUSTOMER_INVOICES_DOWNLOAD_INVOICE_REQUEST' });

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

    return dispatch({ type: 'CUSTOMER_INVOICES_DOWNLOAD_INVOICE_SUCCESS' });
  }).catch((error) => {
    notification['error']({
      placement: 'bottomRight',
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CUSTOMER_INVOICES_DOWNLOAD_INVOICE_FAILED' });
  });
};

export const approveInvoice = (invoiceId, approval_date, { companyAddressObj, companyName, companyLogo }) => (dispatch, getState) => {
  dispatch({ type: 'CUSTOMER_INVOICES_APPROVE_INVOICE_REQUEST' });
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

        return dispatch({ type: 'CUSTOMER_INVOICES_APPROVE_INVOICE_FAILED' });
      }

      return dispatch({ type: 'CUSTOMER_INVOICES_APPROVE_INVOICE_SUCCESS' });
    }).catch((error) => {
      notification['error']({
        placement: 'bottomRight',
        message: 'Approve Invoice',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'CUSTOMER_INVOICES_APPROVE_INVOICE_FAILED' });
    });

  }).catch((error) => {
    notification['error']({
      placement: 'bottomRight',
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CUSTOMER_INVOICES_APPROVE_INVOICE_FAILED' });
  });
};

export const unapproveInvoice = (invoiceId) => (dispatch) => {
  dispatch({ type: 'CUSTOMER_INVOICES_UNAPPROVE_INVOICE_REQUEST' });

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

      return dispatch({ type: 'CUSTOMER_INVOICES_UNAPPROVE_INVOICE_FAILED' });
    }

    return dispatch({ type: 'CUSTOMER_INVOICES_UNAPPROVE_INVOICE_SUCCESS' });
  }).catch((error) => {
    notification['error']({
      placement: 'bottomRight',
      message: 'Un Approve Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CUSTOMER_INVOICES_UNAPPROVE_INVOICE_FAILED' });
  });
}

export const calculateTotalBalance = (invoiceId) => (dispatch, getState) => {
  dispatch({ type: 'CALCULATE_TOTAL_BALANCE_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/invoices/${invoiceId}`
  }).then(({ data }) => {
    const { status } = data;

    if (status === 200) {
      const { shipment_invoice, shipment_invoice_items } = data;
      const { current_default_source_bank } = shipment_invoice;

      const totalBalanceToCharge = calculateTotalAmount({
        invoice: shipment_invoice,
        invoiceItems: shipment_invoice_items,
        chargeList: shipment_invoice.preparation_charges || []
      });

      if (totalBalanceToCharge || totalBalanceToCharge >= 0) {
        return dispatch({
          type: 'CALCULATE_TOTAL_BALANCE_SUCCESS', payload: {
            totalBalanceToCharge,
            current_default_source_bank
          }
        });
      } else {
        notification.warning({
          message: 'Create Charge',
          description: `Invoice has amount of zero`,
          top: 65
        });
        return dispatch({ type: 'CALCULATE_TOTAL_BALANCE_FAILED' });
      }
    }

    notification.warning({
      message: 'Get Invoice',
      description: `Could not get shipment invoice items for invoiceID ${invoiceId}`,
      top: 65
    });

    return dispatch({ type: 'CALCULATE_TOTAL_BALANCE_FAILED' });
  }).catch((error) => {
    notification['error']({
      message: 'Get Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CALCULATE_TOTAL_BALANCE_FAILED' });
  });
};

export const clearChargingAmount = () => (dispatch, getState) => {
  dispatch({ type: 'CLEAR_CHARGING_AMOUNT' });
}

export const confirmPayment = ({ invoiceId, amount, userId, current_default_source_bank }) => (dispatch, getState) => {
  dispatch({ type: 'CONFIRM_PAYMENT_REQUEST' });

  if (current_default_source_bank === false) {
    amount = ((amount) / (1 + (3.5 * 0.01)));
    amount = round(amount, 2);
  } else {
    amount = round(amount, 2);
  }

  return axios({
    method: 'post',
    url: '/api/v2/charges/create_charge',
    params: {
      id: userId,
      invoice_id: invoiceId,
      invoice_type: 'ShipmentInvoice',
    }
  }).then(({ data }) => {
    const { success, message, charge } = data;

    if (success) {
      let notiMessage = 'Payment successful !';
      if (charge.status === 'pending') {
        notiMessage = 'Payment requested successfully !!';
      }

      notification.success({
        message: 'Charge Invoice',
        description: notiMessage,
        top: 65
      });

      return dispatch({ type: 'CONFIRM_PAYMENT_SUCCESS', success });
    }

    notification.warning({
      message: 'Charge Invoice',
      description: message,
      top: 65
    });

    return dispatch({ type: 'CONFIRM_PAYMENT_FAILED', success });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};

    if (!(isEmpty(data)) && (data.message)) {
      notification.error({
        message: 'Charge Invoice',
        description: data.message,
        top: 65
      });
      return dispatch({ type: 'CONFIRM_PAYMENT_FAILED', success: false });
    }

    notification.error({
      message: 'Charge Invoice',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'CONFIRM_PAYMENT_FAILED', success: false });
  });
};

export const getShipmentInvoiceStats = () => (dispatch, getState) => {
  dispatch({ type: 'GET_SHIPMENT_INVOICES_STATS_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/invoices/stats'
  })
    .then(({ data }) => {
      dispatch({
        type: 'GET_SHIPMENT_INVOICES_STATS_SUCCESS',
        payload: { stats: data }
      });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET SHIPMENT INVOICES STATS',
        description: message || error.message,
        top: 65
      });

      return dispatch({ type: 'GET_SHIPMENT_INVOICES_STATS_FAILED', success: false });
    });
};


export const setUpdatedDate = (updatedDate, shipment_id) => (dispatch) => {
  dispatch({ type: 'SET_UPDATE_DATE_REQUEST' })

  return axios({
    method: 'PATCH',
    url: `/api/v2/invoices/${shipment_id}/update_bol_date`,
    params: {
      bol_date: updatedDate
    }
  })
    .then(({ data }) => {
      const { message } = data;

      notification.success({
        message: 'UPDATE DATE SUCCESSFUL',
        description: message,
        top: 65
      });
      return dispatch({ type: 'SET_UPDATE_DATE_SUCCESS' });
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'UPDATE DATE FAILED',
        description: message || error.message,
        top: 65
      });

      return dispatch({ type: 'SET_UPDATE_DATE_FAILED' })
    });
}

export const setRangeDate = (range, mode) => (dispatch, getState) => {
  const { filters } = getState().customerInvoices;
  const filterIndex = findIndex(filters, { field: mode });
  if (filterIndex === -1) {
    if (range && range.length > 0) {
      filters.push({
        field: mode,
        operator: 'in',
        value: {
          from: range[0],
          to: range[1]
        }
      });
    }
  } else {
    if (range && range.length > 1) {
      filters[filterIndex].value.from = range[0];
      filters[filterIndex].value.to = range[1];
    } else if (!range || range.length === 0) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_CUSTOMER_INVOICES', payload: { filters } });
}

export const getExcelRecord = () => (dispatch, getState) => {
  const { filters, sortOptions } = getState().customerInvoices;

  dispatch({ type: 'GET_EXPORT_CUSTOMER_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/invoices',
    params: {
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    const { invoices } = data || {};
    dispatch({ type: 'GET_EXPORT_CUSTOMER_INVOICES_REQUEST_SUCCESS' });
    return ({ invoices: invoices })
  }).catch((error) => {
    if (axios.isCancel(error)) return;

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'Get Products',
      description: message || error.message,
      top: 65
    });

    dispatch({ type: 'GET_EXPORT_CUSTOMER_INVOICES_REQUEST_FAILED' });
    return { error };
  })
}

export const getAggregatedColumns = () => (dispatch, getState) => {
  const { filters, sortOptions } = getState().customerInvoices;
  dispatch({ type: "GET_AGGREGATE_RECORD_REQUEST" });
  return axios({
    method: 'GET',
    url: "/api/v2/invoices/aggregate_records",
    params: {
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  })
    .then(({ data }) => {
      const { aggregated_record, status } = data;

      if (status !== 200) {
        notification.error({
          message: 'COMBINED STATS FAILED',
          description: 'Cannot fetch Combined Stats',
          top: 65
        })
        return dispatch({ type: "GET_AGGREGATE_RECORD_FAILED" });
      }
      notification.success({
        message: 'COMBINED STATS SUCCESSFULL',
        description: 'Combined Stats are successfully fetched',
        top: 65
      })
      return dispatch({ type: "GET_AGGREGATE_RECORD_SUCCESS", payload: { aggregated_record } });

    })
    .catch((error) => {
      if (axios.isCancel(error)) return;
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: "GET AGGREGATE RECORDS FAILED",
        description: message || error.message,
        top: 65
      })
      dispatch({ type: "GET_AGGREGATE_RECORD_FAILED" })
    });
}