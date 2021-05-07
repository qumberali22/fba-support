import axios from 'axios';
import { findIndex } from 'lodash';
import { notification, message } from 'antd';

export const getBase64Image = (imageUrl) => (dispatch) => {
  dispatch({ type: 'GET_BASE_64_IMAGE_FOR_PENDING_PO_INDICES_REQUEST' });
  return axios({
    method: 'get',
    url: imageUrl || '/assets/no-image.png',
    responseType: 'arraybuffer'
  }).then(({ data }) => {
    const base64Image = Buffer.from(data, 'binary').toString('base64');
    return dispatch({ type: 'GET_BASE_64_IMAGE_FOR_PENDING_PO_INDICES_SUCCESS', payload: { base64Image } });
  }).catch(() => dispatch({ type: 'GET_BASE_64_IMAGE_FOR_PENDING_PO_INDICES_FAILED' }));
};

export const getPendingPoIndices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().pendingPoIndices.pagination;
  const { selectedUserIdFilter, filters, sortOptions } = getState().pendingPoIndices;
  dispatch({ type: 'GET_PENDING_PO_INDICES_REQUEST' });
  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices',
    params: {
      page_num: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      },
      user_id: selectedUserIdFilter
    }
  }).then(({ data }) => dispatch({ type: 'GET_PENDING_PO_INDICES_SUCCESS', payload: data })).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET PENDING PO INDICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_PENDING_PO_INDICES_FAILED' });
  });
};

export const exportPOForExpiryDates = (pendingPoIndexId) => (dispatch) => {
  dispatch({ type: 'EXPORT_PO_FOR_EXPIRY_DATES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices/export_for_expiry_dates',
    params: {
      id: pendingPoIndexId
    }
  }).then(({ data }) => {
    const { file_path: filePath } = data || {};
    if (filePath) {
      return dispatch({ type: 'EXPORT_PO_FOR_EXPIRY_DATES_SUCCESS', payload: filePath });
    }
    notification.warning({
      message: 'EXPORT FOR EXPIRY DATES',
      description: 'File path is invalid',
      top: 65
    });
    return dispatch({ type: 'EXPORT_PO_FOR_EXPIRY_DATES_FAILED' });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'EXPORT FOR EXPIRY DATES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'EXPORT_PO_FOR_EXPIRY_DATES_FAILED' });
  });
};

export const deletePendingPoIndices = (id) => (dispatch) => {
  dispatch({ type: 'DELETE_PENDING_PO_INDICES_REQUEST' });

  return axios({
    method: 'delete',
    url: `/api/v2/pending_po_indices/${id}`
  })
    .then(({ data }) => {
      const { success, message } = data;
      if (success) {
        notification.success({
          message: 'DELETE PENDING PO INDICES',
          description: 'Pending PO Index deleted successfully',
          top: 65
        });

        dispatch({ type: 'DELETE_PENDING_PO_INDICES_SUCCESS' });
      } else {
        notification.error({
          message: 'DELETE PENDING PO INDICES',
          description: message,
          top: 65
        });

        return dispatch({ type: 'DELETE_PENDING_PO_INDICES_FAILED' });
      }
    })
    .catch((error) => {
      notification.error({
        message: 'DELETE PENDING PO INDICES',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'DELETE_PENDING_PO_INDICES_FAILED' });
    });
};
export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_PENDING_PO_INDICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/users/all_users'
  }).then(({ data }) => {
    const { users } = data;
    return dispatch({ type: 'GET_USERS_FOR_PENDING_PO_INDICES_SUCCESS', payload: users });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET USERS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USERS_FOR_PENDING_PO_INDICES_FAILED' });
  });
};
export const getVendors = () => (dispatch) => {
  dispatch({ type: 'GET_VENDORS_FOR_PENDING_PO_INDICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices/vendors'
  }).then(({ data }) => {
    const { vendors } = data;
    return dispatch({ type: 'GET_VENDORS_FOR_PENDING_PO_INDICES_SUCCESS', payload: vendors });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET VENDORS',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDORS_FOR_PENDING_PO_INDICES_FAILED' });
  });
};
export const getStatsForPendingPoIndices = () => (dispatch, getState) => {
  const { selectedUserIdFilter } = getState().pendingPoIndices;
  dispatch({ type: 'GET_STATS_FOR_PENDING_PO_INDICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices/combined_data_of_pos',
    params: {
      user_id: selectedUserIdFilter
    }
  }).then(({ data }) => {
    const { po_stat: poStats } = data;
    return dispatch({ type: 'GET_STATS_FOR_PENDING_PO_INDICES_SUCCESS', payload: poStats });
  }).catch((error) => {
    if (axios.isCancel(error)) return;
    notification.error({
      message: 'GET STATS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_STATS_FOR_PENDING_PO_INDICES_FAILED' });
  });
};
export const uploadVendorInvoiceFile = (base64Pdf, id, fileName) => (dispatch) => {
  dispatch({ type: 'UPLOAD_VENDORS_INVOICES_REQUEST' });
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
  data.append('invoice_file', blob, fileName);

  return axios({
    method: 'post',
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    url: `/api/v2/pending_po_indices/${id}/upload_invoice_file`,
    data
  }).then(({ data }) => {
    const { success, pending_po_index } = data;

    if (success) {
      notification.success({
        message: 'UPLOAD VENDORS INVOIC',
        description: 'Invoice uploaded successfully',
        top: 65
      });

      return dispatch({ type: 'UPLOAD_VENDORS_INVOICES_SUCCESS', payload: { pending_po_index } });
    }

    notification.error({
      message: 'UPLOAD VENDORS INVOICE',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPLOAD_VENDORS_INVOICES_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPLOAD VENDORS INVOICE',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPLOAD_VENDORS_INVOICES_FAILED' });
  });
};

export const updatePendingPoIndices = ({ id, updateObj }) => (dispatch) => {
  dispatch({ type: 'UPDATE_PENDING_PO_INDICES_REQUEST' });
  const pending_po_index = {
    ...updateObj
  };
  return axios({
    method: 'put',
    url: `/api/v2/pending_po_indices/${id}`,
    params: {
      id,
      pending_po_index
    }
  }).then(({ data }) => {
    const { success } = data;
    if (success) {
      return dispatch({ type: 'UPDATE_PENDING_PO_INDICES_SUCCESS', payload: data });
    }
    return dispatch({ type: 'UPDATE_PENDING_PO_INDICES_FAILED' });
  }).catch((error) => {
    notification.error({
      message: 'UPDATE PENDING PO FAILED',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'UPDATE_PENDING_PO_INDICES_FAILED' });
  });
};

export const setVendorNameFilter = (vendorId) => (dispatch, getState) => {
  const { filters } = getState().pendingPoIndices;
  const filterIndex = findIndex(filters, { field: 'vendor_id' });
  if (filterIndex === -1) {
    if (vendorId) {
      filters.push({
        field: 'vendor_id',
        operator: 'in',
        value: vendorId
      });
    }
  } else if (vendorId) {
    filters[filterIndex].value = vendorId;
  } else if (!vendorId) {
    filters.splice(filterIndex, 1);
  }
  dispatch({ type: 'SET_FILTERS_PENDING_PO_INDICES', payload: { filters } });
};

export const setUserFilter = (userId) => (dispatch) => {
  dispatch({
    type: 'SET_USERID_FILTER_PENDING_PO_INDICES',
    payload: userId || null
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

export const setPoStatusFilter = (status) => (dispatch, getState) => {
  const { filters } = getState().pendingPoIndices;
  const filterIndex = findIndex(filters, { field: 'pending_status' });
  if (filterIndex === -1) {
    if (status || status === 0) {
      filters.push({
        field: 'pending_status',
        operator: '=',
        value: status
      });
    }
  } else if (status || status === 0) {
    filters[filterIndex].value = status;
  } else if (!status) {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: 'SET_FILTERS_PENDING_PO_INDICES', payload: { filters } });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().pendingPoIndices;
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

  dispatch({ type: 'SET_FILTERS_PENDING_PO_INDICES', payload: { filters } });
};

export const getExportPendingPoIndices = ({ withoutPagination }) => (dispatch, getState) => {
  const { filters } = getState().pendingPoIndices;
  dispatch({ type: 'GET_EXPORT_PENDING_PO_INDICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices',
    params: {
      without_pagination: withoutPagination,
      filters_hash: {
        filters: (filters || [])
      }
    }
  })
    .then(({ data }) => {
      const { pending_po_indices } = data || {};
      dispatch({ type: 'GET_EXPORT_PENDING_PO_INDICES_SUCCESS' });

      return { pendingPoIndices: pending_po_indices };
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET PENDING PO INDICES',
        description: message || error.message,
        top: 65
      });

      return dispatch({ type: 'GET_EXPORT_PENDING_PO_INDICES_FAILED' });
    });
};

export const getReconExcel = ({ ids }) => (dispatch) => {
  dispatch({ type: 'GET_RECON_EXCEL_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/pending_po_indices/download_recon_file',
    // url: 'https://fba-skynets-csvs.s3.amazonaws.com/April_2020_1177_vina728%40gmail.com.pdf'
    params: { ids }
  })
    .then(({ data }) => {
      const { file_url } = data || {};
      console.log('this is the file_url: ', file_url);
      dispatch({ type: 'GET_RECON_EXCEL_SUCCESS' });

      return { link: file_url };
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;

      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET PENDING PO INDICES',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_RECON_EXCEL_FAILED' });
      return { error };
    });
};


export const getExtraReconExel = ({ ids }) => (dispatch) => {
  dispatch({ type: 'GET_GRAND_TOTAL_EXCEL_REQUEST' });

  return axios({
    method: 'GET',
    url: '/api/v2/pending_po_indices/download_recon_total_stat_file',
    params: { ids }
  })
    .then(({ data }) => {
      const { file_url } = data || {};
      dispatch({ type: 'GET_GRAND_TOTAL_EXCEL_REQUEST_SUCCESS' });

      return { link: file_url }
    })
    .catch((error) => {
      if (axios.isCancel(error)) return;

      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'GET PENDING PO INDICES',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_GRAND_TOTAL_EXCEL_REQUEST_FAILED' });
      return { error }
    });
}

export const updateExpectedDate = (date, id) => (dispatch) => {

  dispatch({ type: 'UPDATE_EXPECTED_DELEVERY_DATE_REQUEST' });

  return axios({
    method: 'POST',
    url: `/api/v2/pending_po_indices/${id}/expected_delivery_at`,
    data: {
      expected_delivery_date: date
    }
  }).then(({ data }) => {
    const { message, success } = data || {};
    if (success) {
      notification.success({
        message: 'UPDATE EXPECTED DATE',
        description: message || 'Date Updated Successfully',
        top: 65
      })
      return dispatch({ type: 'UPDATE_EXPECTED_DELEVERY_DATE_SUCCESS' });
    } else {
      notification.error({
        message: 'UPDATE EXPECTED DATE',
        description: message || 'Date Updated Failed',
        top: 65
      })
      return dispatch({ type: 'UPDATE_EXPECTED_DELEVERY_DATE_FAILED' });
    }
  }).catch((error) => {
    if (axios.isCancel(error)) return;

    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GET PENDING PO INDICES',
      description: message || error.message,
      top: 65
    });
    return dispatch({ type: 'UPDATE_EXPECTED_DELEVERY_DATE_FAILED' });
  })
}