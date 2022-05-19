import axios from 'axios';
import { notification } from 'antd';
import { find } from 'lodash'

export const submitWalkmartFile = ({ url, email, is_listing }) => (dispatch) => {
  let data;
  if (is_listing) {
    data = {
      url,
      is_listing
    }
  } else {
    data = {
      url,
      email,
      is_listing
    }
  }

  dispatch({
    type: 'SUBMIT_WALMART_FILE_FOR_JSON_REQUEST',
    payload: { fetching: true }
  });

  return axios({
    method: 'POST',
    url: '/api/v2/file_uploads/submit_walmart_file',
    data
  })
    .then(({ data }) => {
      const { success } = data || {};
      if (success) {
        dispatch({
          type: 'SUBMIT_WALMART_FILE_FOR_JSON_SUCCESS',
          payload: { fetching: false }
        });

        notification.success({
          message: 'SUBMIT WALMART FILE',
          description: data.message,
          top: 65
        });
        return { isSuccess: true };
      } else {
        notification.error({
          message: 'SUBMIT WALMART FILE',
          description: data.message || 'Submit Walmart File Failed',
          top: 65
        })
        return { isSuccess: true }
      }
    })
    .catch(({ response, message }) => {
      notification.error({
        message: 'SUBMIT WALMART FILE',
        description: response?.data?.message || message,
        top: 65
      });

      dispatch({
        type: 'SUBMIT_WALMART_FILE_FOR_JSON_FAILED',
        payload: { fetching: false }
      });

      return { isSuccess: false };
    });
};

export const setFetching = ({ fetching }) => (dispatch) => {
  dispatch({
    type: 'SUBMIT_WALMART_FILE_FOR_JSON_REQUEST',
    payload: { fetching }
  });
}

export const deleteItem = (listing_sku, userId, reason) => (dispatch) => {
  dispatch({ type: 'DELETE_ITEM_REQUEST' });

  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/remove_walmart_item`,
    data: {
      listing_sku,
      sales_support_user_id: userId,
      reason
    }
  }).then(({ data }) => {
    const { success, message } = data || {};
    if (success) {
      return dispatch({ type: 'DELETE_ITEM_SUCCESS' })
    } else {
      notification.error({
        message: 'DELETE ITEM',
        description: message || 'Delete Item Failed',
        top: 65
      })
      return dispatch({ type: 'DELETE_ITEM_FAILED' });
    }
  }).catch((error) => {
    const { response, message } = error || {}
    notification.error({
      message: 'DELETE ITEM',
      description: message || response.message || 'Delete Item Failed',
      top: 65
    })
    return dispatch({ type: 'DELETE_ITEM_FAILED' })
  })
}

export const getDataForGrid = (userId) => (dispatch, getState) => {
  const { pagination, search_term, source_type, listing_type } = getState().upload;
  const { page_num, per_page } = pagination || {};
  dispatch({ type: 'GET_LIST_MATCHES_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.LISTER_BASE_URL}/api/matches/${userId}/list_matches`,
    headers: {
      'Authorization': process.env.LISTER_AUTH_TOKEN
    },
    params: {
      per_page: per_page || 25,
      page: page_num || 1,
      search_term: search_term || '',
      source_type: source_type || '',
      listing_type: listing_type || ''
    }
  }).then(({ data }) => {
    if (data) {
      const { total } = data || {};
      return dispatch({ type: 'GET_LIST_MATCHES_SUCCESSFULL', payload: { list: data.data, total } })
    } else {
      notification.error({
        message: 'GET LIST MATCHES',
        description: 'Getting List Failed',
        top: 65
      });
      return dispatch({ type: 'GET_LIST_MATCHES_FAILED' })
    }
  }).catch((error) => {
    return dispatch({ type: 'GET_LIST_MATCHES_FAILED' })
  })
}

export const getSourceDimensions = (sourceId) => (dispatch, getState) => {
  dispatch({ type: 'GET_SOURCE_DIMENSIONS_REQUEST' })
  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/fetch_realtime_dimensions`,
    data: {
      source_identifier: sourceId || null
    }
  }).then(({ data }) => {
    if (data) {
      const { package_dimensions } = data || {};
      return dispatch({ type: 'GET_SOURCE_DIMENSIONS_SUCCESSFULL', payload: { package_dimensions } })
    } else {
      notification.error({
        message: 'GET SOURCE DIMENSIONS',
        description: 'Getting source dimensions failed',
        top: 65
      });
      return dispatch({ type: 'GET_SOURCE_DIMENSIONS_FAILED' })
    }
  }).catch((error) => {
    return dispatch({ type: 'GET_SOURCE_DIMENSIONS_FAILED' })
  })
}

export const updateSupplierDetails = (data) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_SUPPLIER_DETAILS_REQUEST' })
  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/supplier/add_supplier`,
    data
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'UPDATE_SUPPLIER_DETAILS_SUCCESSFULL', payload: {} })
    } else {
      notification.error({
        message: 'UPDATE SUPPLIER DETAILS',
        description: 'updating supplier details failed',
        top: 65
      });
      return dispatch({ type: 'UPDATE_SUPPLIER_DETAILS_FAILED' })
    }
  }).catch((error) => {
    return dispatch({ type: 'UPDATE_SUPPLIER_DETAILS_FAILED' })
  })
}

export const setPageNum = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_PAGE_NUMBER_FOR_UPLOAD', payload: { page_num } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_PER_PAGE_FOR_UPLOAD', payload: { per_page } })
}

export const getReasonSuggestions = () => (dispatch) => {
  dispatch({ type: 'GET_REMOVAL_SUGGESTIONS_REQUEST' });

  return axios({
    method: 'get',
    url: `${process.env.LISTER_BASE_URL}/api/matches/get_reasons`
  }).then(({ data }) => {
    const { success, reasons, message } = data || {};
    if (success) {
      return dispatch({ type: 'GET_REMOVAL_SUGGESTIONS_SUCCESS', payload: { removeForReasons: reasons } })
    } else {
      notification.error({
        message: 'REMOVAL REASONS',
        description: message || 'Failed to Fetch',
        top: 65
      });
      return dispatch({ type: 'GET_REMOVAL_SUGGESTIONS_FAILED' })
    }
  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'REMOVAL REASONS',
      description: message || error.message || 'Failed to Fetch',
      top: 65
    })
    return dispatch({ type: 'GET_REMOVAL_SUGGESTIONS_FAILED' })
  })
}

export const getListingReport = ({ userId }) => (dispatch) => {
  dispatch({ type: 'GET_LISTING_REPORT_REQUEST' })

  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/report_process/fetch_listings_report`,
    data: {
      sales_support_user_id: userId
    }
  }).then(({ data }) => {


    const blob = new Blob([data], { type: 'arraybuffer' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `Listing_Report.csv`);
    link.click();


    return dispatch({ type: 'GET_LISTING_REPORT_SUCCESS' })

  }).catch((error) => {

    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'Listing Report',
      description: message || error.message || 'Failed to Fetch',
      top: 65
    })

    return dispatch({ type: 'GET_LISTING_REPORT_FAILED' })

  })
}

export const getSuppliers = () => (dispatch) => {

  dispatch({ type: 'GETTING_SUPPLIERS_REQUEST' })

  return axios({
    method: 'get',
    url: `${process.env.LISTER_BASE_URL}/api/supplier_platforms`
  }).then(({ data }) => {
    return dispatch({ type: 'GETTING_SUPPLIERS_SUCCESS', payload: { suppliers: data } })
  }).catch((error) => {

    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'Getting Suppliers',
      description: message || error.message || 'Failed to Fetch',
      top: 65
    })

    return dispatch({ type: 'GETTING_SUPPLIERS_FAILED' })
  })
}

export const keywordFilter = (value) => (dispatch) => {
  dispatch({ type: 'SET_FILTER', payload: { search_term: value } })
}

export const supplierFilter = (value) => (dispatch) => {
  dispatch({ type: 'SET_SUPPLIER_FILTER', payload: { source_type: value } })
}

export const listingTypeFilter = (value) => (dispatch) => {
  dispatch({ type: 'SET_LISTING_TYPE_FILTER', payload: { listing_type: value } })
}

export const setListingToggleValue = ({ val, type }) => (dispatch) => {
  if (type == 'listing') {
    dispatch({ type: 'SET_SWITCH_TOGGLER_VALUE', payload: val })
  } else {
    dispatch({ type: 'SET_SWITCH_VACTION_MODE', payload: val })
  }
}

export const dropShippingVerificationHandler = ({ matching_ids_arr, actionValue, client_id }) => (dispatch, getState) => {
  let matching_ids = matching_ids_arr?.map(({ listing_id }) => listing_id);

  dispatch({ type: 'DROPSHIPPING_VERIFICATION_REQUEST' })
  return axios({
    url: `${process.env.LISTER_BASE_URL}/api/shipping_analyzer/update_two_steps_verification`,
    method: 'POST',
    data: {
      client_id,
      matches_array: matching_ids,
      status: actionValue
    }
  }).then(({ data }) => {
    let original_skus = '';
    const { data: missing_weight_items_ids } = data || {}
    if (missing_weight_items_ids.length) {

      missing_weight_items_ids.forEach((item) => {
        const match = find(matching_ids_arr, (n) => item == n.listing_id);
        original_skus += match?.listing_sku || ''
      })

      notification.warning({
        message: 'DropShipping',
        description: `We could not enable 2-STEP Shipping for Skus ${original_skus} because of Missing Dimensions`,
        top: 65
      })
    }
    return dispatch({ type: 'DROPSHIPPING_VERIFICATION_SUCCESS' })
  })
    .catch((error) => {
      const { response } = error;
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'VERIFYING DROPSHIPPING',
        description: message || error.message || 'Failed to Verify!',
        top: 65
      })

      return dispatch({ type: "DROPSHIPPING_VERIFICATION_FAILED" })
    })
}


export const dimensionsHandler = ({ dimensions, sku, email }) => (dispatch) => {
  dispatch({ type: 'EDIT_DIMENSIONS_REQUEST' })

  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/shipping_analyzer/update_dimensions`,
    data: {
      sku,
      email,
      marketplace: "Walmart",
      dimensions
    }
  }).then(({ data }) => {
    return dispatch({ type: 'EDIT_DIMENSIONS_SUCCESS' })

  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'EDIT DIMENSIONS',
      description: message || error.message || 'Failed to Update!',
      top: 65
    })

    return dispatch({ type: 'EDIT_DIMENSIONS_FAILED' })
  })
}

export const searchSkuItemId = (keyword) => (dispatch) => {

  dispatch({ type: 'GET_SOURCE_ITEM_IDENTIFIER_REQUEST' });

  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/source_info`,
    data: {
      search_key: keyword
    }
  }).then(({ data }) => {
    const { source_item_identifier, source_url, message, platform } = data || {}

    if (source_item_identifier) {
      return dispatch({ type: 'GET_SOURCE_ITEM_IDENTIFIER_SUCCESS', payload: { source_item_identifier, source_url, platform } })
    } else {
      notification.error({
        message: 'SOURCE ITEM IDENTIFIER',
        description: message || 'Record Not Found!',
        top: 65
      })
      return dispatch({ type: 'GET_SOURCE_ITEM_IDENTIFIER_FAILED' })
    }
  }).catch((error) => {

    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'SOURCE ITEM IDENTIFIER',
      description: message || error.message || 'Record Not Found!',
      top: 65
    })

    return dispatch({ type: 'GET_SOURCE_ITEM_IDENTIFIER_FAILED' })

  })
}

export const getVacationStatus = (client_id) => (dispatch) => {

  dispatch({ type: 'GET_VACATION_STATUS_REQUEST ' })


  return axios({
    method: 'post',
    url: `${process.env.LISTER_BASE_URL}/api/get_vaccation_mode_status`,
    data: {
      client_id
    }
  }).then(({ data }) => {
    const { status, sucess } = data || {}
    if (sucess) {
      return dispatch({ type: 'GET_VACATION_STATUS_SUCCESS', payload: { vacation_mode: status } })
    } else {
      return dispatch({ type: 'GET_VACATION_STATUS_FAILED' })
    }
  }).catch((error) => {

    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'VACATION STATUS',
      description: message || error.message || "Failed To Get",
      top: 65
    })

    return dispatch({ type: 'GET_VACATION_STATUS_FAILED' })
  })
}

export const updateVacationMode = (cunsumer_key, vacationModeValue, reason) => (dispatch) => {
  dispatch({ type: 'UPDATE_ACTIVE_ACCOUNT_STATUS_REQUEST' })

  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/update_active_accounts`,
    data: {
      is_admin: false,
      status: vacationModeValue,
      client_id: cunsumer_key,
      reason
    }
  }).then(({ data }) => {
    return dispatch({ type: 'UPDATE_ACTIVE_ACCOUNT_STATUS_SUCCESS', payload: { vacation_mode: vacationModeValue } })
  }).catch((error) => {

    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.warning({
      message: 'UPDATE VACATION MODE',
      description: message || error.message || 'Failed To Update',
      top: 65
    });

    return dispatch({ type: 'UPDATE_ACTIVE_ACCOUNT_STATUS_FAILED' })
  })
}

export const clearFields = () => (dispatch) => {
  return dispatch({ type: 'GET_SOURCE_ITEM_IDENTIFIER_FAILED' })
}

export const updateManualRefreshingStatus = ({ client_id, sku, enable_manual_refresher, supplier_name }) => (dispatch) => {
  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/matches/update_manual_refreshing`,
    data: {
      client_id,
      sku: [sku],
      enable_manual_refresher,
      supplier_name
    }
  }).then(({ data }) => {
    const { updated_records } = data || {};
    if (!updated_records) {
      notification.error({
        message: 'UPDATE MANUAL REFRESHING STATUS',
        description: 'No Listing Record Updated',
        top: 65
      });
    }
  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPDATE MANUAL REFRESHING STATUS',
      description: message || error.message || 'Failed To Update',
      top: 65
    });
  })
}

export const fetchAndUpdateAccountManualRefreshingStatus = ({ enable_manual_refresher, client_id, is_updated }) => (dispatch) => {
  dispatch({ type: 'FETCH_ACCOUNT_MANUAL_REFRESHING_STATUS_REQUEST' })

  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/matches/account_manual_refreshing`,
    data: {
      enable_manual_refresher,
      client_id,
      is_updated
    }
  }).then(({ data }) => {
    const { manual_refresh_status } = data || {};
    dispatch({ type: 'FETCH_ACCOUNT_MANUAL_REFRESHING_STATUS_SUCCESS', payload: { account_manual_refreshing_status: manual_refresh_status } })
  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    if (!is_updated) {
      notification.error({
        message: 'Fetch Account Manual Refreshing Status',
        description: message || error.message || 'Failed To Fetch',
        top: 65
      });
    }
    else {
      notification.error({
        message: 'Update Account Manual Refreshing Status',
        description: message || error.message || 'Failed To Update',
        top: 65
      });
    }

    dispatch({ type: 'FETCH_ACCOUNT_MANUAL_REFRESHING_STATUS_FAILED' })
  })
}

export const updateSupplierSettings = (data) => (dispatch, getState) => {
  dispatch({ type: 'UPDATE_SUPPLIER_SETTINGS_REQUEST' })
  return axios({
    method: 'POST',
    url: `${process.env.LISTER_BASE_URL}/api/supplier/update_supplier_settings`,
    data
  }).then(({ data }) => {
    notification.success({
      message: 'UPDATE SUPPLIER LISTING',
      description: data.message || 'Successfully Updated Supplier Listing',
      top: 65
    });
    return dispatch({ type: 'UPDATE_SUPPLIER_SETTINGS_SUCCESSFULL', payload: { sucess: true } })
  }).catch((error) => {
    notification.error({
      message: 'UPDATE SUPPLIER LISTING',
      description: error.message || 'Updating Supplier Listing Failed',
      top: 65
    });
    return dispatch({ type: 'UPDATE_SUPPLIER_SETTINGS_FAILED', payload: { sucess: false } })
  })
}
