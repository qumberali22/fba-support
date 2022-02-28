import axios from 'axios';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';
import { amazonCheckList } from '../../constants/amazonCheckList'
import { walamartCheckList } from '../../constants/walmartCheckList'

export const retryFileProcessing = (fileId) => (dispatch, getState) => {
  dispatch({ type: 'RETRY_FILE_PROCESSING_REQUEST' });
  return axios({
    method: 'post',
    url: `/api/v2/file_uploads/${fileId}/retry_file_processing`
  }).then(({ data }) => {
    return dispatch({ type: 'RETRY_FILE_PROCESSING_SUCCESS' });
  }).catch((error) => {
    return dispatch({ type: 'RETRY_FILE_PROCESSING_FAILED' });
  });
}

export const getUploadedFiles = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().catalogJobs.pagination;
  const { filters, sortOptions } = getState().catalogJobs;
  dispatch({ type: 'GET_UPLOADED_FILES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/file_uploads',
    params: {
      filters_hash: {
        pageNumber: (pageNumber || 1),
        limit: (pageSize || 25),
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_UPLOADED_FILES_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET UPLOADED FILES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_UPLOADED_FILES_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_CATALOG_JOBS', payload: { pageNumber } });
}

export const fetchVendorNames = () => (dispatch, getState) => {
  dispatch({ type: 'GET_VENDOR_NAMES_REQUEST_FOR_CATALOG_JOBS' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/vendors',
  }).then(({ data }) => {
    const { message } = data;
    return dispatch({ type: 'GET_VENDOR_NAMES_SUCCESS_FOR_CATALOG_JOBS', payload: message });
  }).catch((error) => {
    notification.error({
      message: 'FetchVendorNames',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDOR_NAMES_FAILED_FOR_CATALOG_JOBS' });
  });
};

export const saveFileNameAndVendorId = (original_file_name, uniqueId, vendorId, real_prep_fee, inbound_fee, is_amazon_processing_required, is_walmart_processing_required) => (dispatch, getState) => {
  dispatch({ type: 'SAVE_FILENAME_AND_VENDORID_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/file_uploads/initiate_file_processing',
    params: {
      original_file_name,
      uniqueId,
      vendor_id: vendorId,
      real_prep_fee,
      inbound_fee,
      is_amazon_processing_required,
      is_walmart_processing_required
    }
  }).then(({ data }) => {
    return dispatch({ type: 'SAVE_FILENAME_AND_VENDORID_SUCCESS' });
  }).catch((error) => {
    return dispatch({ type: 'SAVE_FILENAME_AND_VENDORID_FAILED' });
  });
}

export const importProducts = (products, data) => (dispatch, getState) => {
  dispatch({ type: 'IMPORT_PRODUCTS_REQUEST' });

  const { data, uniqueId, is_amazon_processing_required, is_walmart_processing_required } = products;
  const json = JSON.stringify(data);
  return axios({
    method: 'get',
    url: '/api/v2/file_uploads/presiged_url',
    params: {
      file_name: uniqueId,
      is_amazon_processing_required,
      is_walmart_processing_required
    }
  }).then(({ data }) => {
    const { url_amazon, url_walmart } = data;
    let arr = [{ url: url_amazon }, { url: url_walmart }]
    let signedRequest;
    if (is_amazon_processing_required && is_walmart_processing_required) {
      const uploadingResults = arr?.map(({ url }) => {
        return (
          axios({
            method: 'PUT',
            url,
            data: json,
            headers: {
              'Content-Type': 'application/json'
            }
          })
        )
      });
      Promise.all([uploadingResults]).then((res) => {
        return dispatch({ type: 'IMPORT_PRODUCTS_SUCCESS' })
      }).catch((err) => {
        return dispatch({ type: 'IMPORT_PRODUCTS_FAILED' })
      })

    } else {
      signedRequest = is_amazon_processing_required ? url_amazon : url_walmart;
      const options = {
        headers: {
          'Content-Type': 'application/json'
        }
      };

      return axios.put(signedRequest, json, options)
        // return axios.put(url_amazon,json,options)
        .then(result => {
          return dispatch({ type: 'IMPORT_PRODUCTS_SUCCESS' });
        })
    }

  }).catch((error) => {
    return dispatch({ type: 'IMPORT_PRODUCTS_FAILED' });
  });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_CATALOG_JOBS', payload: { pageSize } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().catalogJobs;

  const filterIndex = findIndex(filters, { field: 'search_term' });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: 'search_term',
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

  dispatch({ type: 'SET_FILTERS_CATALOG_JOBS', payload: { filters } });
}

export const saveNewVendor = (vendorName) => (dispatch, getState) => {
  dispatch({ type: 'ADD_VENDOR_REQUEST' });
  const vendor = {
    name: vendorName
  };
  return axios({
    method: 'post',
    url: '/api/v2/users/add_vendor',
    params: {
      vendor: JSON.stringify(vendor)
    }
  }).then(({ data }) => {
    const { status, message, vendor } = data;
    const { name } = vendor;
    if (status === 200) {
      notification.success({
        message: 'New Vendor',
        description: `Vendor ${name} added successfully!`,
        top: 60
      });
      return dispatch({ type: 'ADD_VENDOR_SUCCESS' });
    } else {
      notification.warning({
        message: 'New Vendor',
        description: message,
        top: 60
      });
      return dispatch({ type: 'ADD_VENDOR_FAILED' });
    }
  }).catch((error) => {
    notification.error({
      message: 'New Vendor',
      description: error.message,
      top: 60
    });
    return dispatch({ type: 'ADD_VENDOR_FAILED' });
  });
}

export const saveUserSetting = () => (dispatch, getState) => {
  const { catalogJobs, currentUser } = getState();
  const { amazonExtractedValues, walmartExtractedValues, } = catalogJobs || {}
  const { id } = currentUser || {}
  let user = {};

  let amazon_keys = amazonExtractedValues.join(",");
  let walmart_keys = walmartExtractedValues.join(",")

  user["columns_not_required_for_amazon_file"] = amazon_keys;
  user["columns_not_required_for_walmart_file"] = walmart_keys

  dispatch({ type: 'SAVE_USER_SETTING_REQUETS' })
  return axios({
    method: 'put',
    url: `/api/v2/users/${id}`,
    params: {
      user
    }
  }).then(({ data }) => {
    const { status, message, user } = data || {};
    if (status) {
      return dispatch({ type: 'SAVE_USER_SETTING_SUCCESS', payload: { user } })
    } else {
      notification.error({
        message: 'UPDATE USER',
        description: message || 'Failed to Update',
        top: 65
      })

      return dispatch({ type: 'SAVE_USER_SETTING_FAILED' })
    }
  }).catch((error) => {

    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'UPDATE USER',
      description: message || error.message || 'Failed to Update',
      top: 65
    })

    return dispatch({ type: 'SAVE_USER_SETTING_FAILED' })
  })
}

export const getUserSettingForFile = () => (dispatch) => {
  dispatch({ type: 'GET_USER_SETTINGS_REQUEST' })

  return axios({
    method: 'GET',
    url: '/api/v2/file_uploads/get_user'
  }).then(({ data }) => {
    const { user, success, message } = data || {};
    if (success) {
      const { columns_not_required_for_amazon_file, columns_not_required_for_walmart_file } = user || {}

      let checkedAmazonFields = [];
      let checkedWalmartFields = [];
      let amazonExtractedValues = [];
      let walmartExtractedValues = [];

      amazonCheckList.forEach((item) => {
        if (!columns_not_required_for_amazon_file?.split(',').includes(item)) {
          checkedAmazonFields.push(item);
        } else {
          amazonExtractedValues.push(item)
        }
      })

      walamartCheckList.forEach((item) => {
        if (!columns_not_required_for_walmart_file?.split(',').includes(item)) {
          checkedWalmartFields.push(item);
        } else {
          walmartExtractedValues.push(item)
        }
      })
      dispatch({ type: 'GET_USER_SETTINGS_SUCCESS', payload: { user, checkedAmazonFields, checkedWalmartFields, amazonExtractedValues, walmartExtractedValues } })
      return
    } else {
      notification.error({
        message: 'GET USER SETTINGS',
        description: message || 'Failed to get!',
        top: 65
      })

      return dispatch({ type: 'GET_USER_SETTINGS_FAILED' })
    }
  }).catch((error) => {
    const { response } = error;
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'GET USER SETTINGS',
      description: message || error.message || 'Failed to get!',
      top: 65
    })

    return dispatch({ type: 'GET_USER_SETTINGS_FAILED' })

  })
}

export const setGridFilters = (gridfilters) => (dispatch, getState) => {
  const { filters } = getState();
  const keywordFilter = find(filters, { field: 'keyword' });
  if (keywordFilter) {
    gridfilters.push(keywordFilter)
  }
  dispatch({ type: 'SET_FILTERS_CATALOG_JOBS', payload: { filters: gridfilters } });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_CATALOG_JOBS', payload: { sortOptions } });
}

export const setExtractedValues = ({ amazonExtractedValues, walmartExtractedValues }) => (dispatch) => {
  if (amazonExtractedValues) {
    dispatch({ type: "SET_EXTRATCED_VALUES", payload: { amazonExtractedValues } })
  } else if (walmartExtractedValues) {
    dispatch({ type: "SET_EXTRATCED_VALUES", payload: { walmartExtractedValues } })
  } else {

    dispatch({ type: "SET_EXTRATCED_VALUES", payload: { amazonExtractedValues, walmartExtractedValues } })
  }
}
