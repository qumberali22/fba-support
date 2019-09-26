import axios from 'axios';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

export const downloadFile = (fileId) => (dispatch, getState) => {
  dispatch({ type: 'DOWNLOAD_FILE_REQUEST' });

  if (fileId){
    const fileUrl = `/api/v2/file_uploads/${fileId}/generate_csv`;
    window.open(fileUrl, '_blank');
  }
  else {
    notification.error({
      message: 'DOWNLOAD FILE',
      description: 'FileId does not exist',
      top: 65
    });
  }
  
  return dispatch({ type: 'DOWNLOAD_FILE_FAILED' });
}

export const downloadSampleFile = () => (dispatch, getState) => {
  dispatch({ type: 'RETRY_FILE_PROCESSING_REQUEST' });

  const sampleList = [
    {upc: '89382112303', item:'AK702', name:'AK ORIGINAL SALSA', cost: '$2.58', quantity:12, sku:'WCF-AK702'},
    {upc: '89382112808', item:'AK712', name:'AK STEAK SAUCE', cost: '$2.93', quantity:12, sku:'WCF-AK712'},
    {upc: '89382116295', item:'AK729', name:'AK BBQ SAUCE AZ STYLE', cost: '$2.93', quantity:12, sku:'WCF-AK729'}
  ];

  // let ws = XLSX.utils.json_to_sheet([
  //   { A: 'UPC', B: 'ITEM', C: 'NAME', D: 'COST', E: 'CASE QTY', F: 'SKU' }
  // ], { header: ['A', 'B', 'C', 'D', 'E', 'F'], skipHeader: true });
  // ws = XLSX.utils.sheet_add_json(ws, sampleList, { header: ['upc', 'item', 'name', 'cost', 'quantity', 'sku'], skipHeader: true, origin: 'A7' });
  // const wb = XLSX.utils.book_new();
  // XLSX.utils.book_append_sheet(wb, ws, 'SampleFile');

  // XLSX.writeFile(wb, `${shipmentName}  [${shipmentId}].xlsx`);

  dispatch({ type: 'RETRY_FILE_PROCESSING_REQUEST' });
}

export const retryFileProcessing = (fileId) => (dispatch, getState) => {
  dispatch({ type: 'RETRY_FILE_PROCESSING_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/file_uploads/retry_file_processing',
    params: {
      id: fileId
    }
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

export const saveFileNameAndVendorId = (original_file_name, uniqueId,  vendorId) => (dispatch, getState) => {
  dispatch({ type: 'SAVE_FILENAME_AND_VENDORID_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/file_uploads/initiate_file_processing',
    params: {
      original_file_name,
      uniqueId,
      vendor_id: vendorId
    }
  }).then(({ data }) => {
    return dispatch({ type: 'SAVE_FILENAME_AND_VENDORID_SUCCESS' });
  }).catch((error) => {
    return dispatch({ type: 'SAVE_FILENAME_AND_VENDORID_FAILED' });
  });
}

export const importProducts = products => (dispatch, getState) => {
  dispatch({ type: 'IMPORT_PRODUCTS_REQUEST' });

  const { data, uniqueId } = products;
  const json = JSON.stringify(data);
  return axios({
    method: 'get',
    url: '/api/v2/file_uploads/presiged_url',
    params: {
      file_name: uniqueId
    }
  }).then(({ data }) => {
    const { url, file_id } = data;
    const signedRequest = url;
    const options = {
      headers: {
        'Content-Type': 'application/json'
      }
    };

    return axios.put(signedRequest,json,options)
    .then(result => {
      return dispatch({ type: 'IMPORT_PRODUCTS_SUCCESS'});
    })
  }).catch((error) => {
    return dispatch({ type: 'IMPORT_PRODUCTS_FAILED' });
  });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_CATALOG_JOBS', payload: { pageSize } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().catalogJobs;
  
  const filterIndex = findIndex(filters, { field: 'search_term'  });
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
