import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

export const getProducts = (startDate, endDate) => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().sales.pagination;
  const { filters, sortOptions } = getState().sales;
  dispatch({ type: 'GET_SALES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/reports/products',
    params: {
      startDate,
      endDate,
      page: (pageNumber || 1),
      per: (pageSize || 25),
      filters: (filters || []),
      sortOptions: (sortOptions || {})
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_SALES_SUCCESS', payload: data });
  }).catch((error) => {
    notification['error']({
      message: 'Get sales',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_SALES_FAILED' });
  });
};

export const getGraphAndAggregateData = (startDate, endDate) => (dispatch, getState) => {
  const { filters } = getState().sales;
  dispatch({ type: 'GET_GRAPH_DATA_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/reports/sales',
    params: {
      startDate,
      endDate,
      filters_hash: {
        filters: (filters || [])
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_GRAPH_DATA_SUCCESS', payload: data });
  }).catch((error) => {
    notification['error']({
      message: 'Get graph and aggregate data',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_GRAPH_DATA_FAILED' });
  });
};

export const fetchVendorNames = () => (dispatch, getState) => {
  dispatch({ type: 'GET_VENDOR_NAMES_REQUEST_FOR_SALES' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/vendors',
  }).then(({ data }) => {
    const { message } = data;
    return dispatch({ type: 'GET_VENDOR_NAMES_SUCCESS_FOR_SALES', payload: message });
  }).catch((error) => {
    notification['error']({
      message: 'FetchVendorNames',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_VENDOR_NAMES_FAILED_FOR_SALES' });
  });
};

export const setVendorNameFilter = (vendorId) => (dispatch, getState) => {
  const { filters } = getState().sales;
  const filterIndex = findIndex(filters, { field: 'vendor_id' });
  if (filterIndex === -1) {
    if (vendorId) {
      filters.push({
        field: 'vendor_id',
        operator: 'in',
        value: vendorId
      });
    }
  } else {
    if (vendorId) {
      filters[filterIndex].value = vendorId;
    } else if (!vendorId) {
      filters.splice(filterIndex, 1);
    }
  }

  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters } });
}

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_SALES', payload: { pageNumber } });
}

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_SALES', payload: { pageSize } });
}

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().sales;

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

  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters } });
}

export const setGridFilters = (gridfilters) => (dispatch, getState) => {
  dispatch({ type: 'SET_FILTERS_SALES', payload: { filters: gridfilters } });
}

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_SALES', payload: { sortOptions } });
}

export const getExportSales = ({ startDate, endDate, withoutPagination }) => (dispatch, getState) => {
  const { filters } = getState().sales;
  dispatch({ type: 'GET_EXPORT_SALES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/reports/products',
    params: {
      without_pagination: withoutPagination,
      startDate,
      endDate,
      filters: (filters || [])
    }
  })
    .then(({ data }) => {
      const { products } = data || {};
      dispatch({ type: 'GET_EXPORT_SALES_SUCCESS' });

      return { products };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: 'Get sales',
        description: message || error.message,
        top: 65
      });

      dispatch({ type: 'GET_EXPORT_SALES_FAILED' });
      return { error };
    });
};


export const createMiscellaneousExpense = ({ description, amount, charged_at, channel }) => (dispatch, getState) => {
  return axios({
    method: 'post',
    url: '/api/v2/miscellaneous_charges',
    params: {
      miscellaneous_charge: {
        description,
        amount,
        charged_at,
        channel
      }
    }
  })
    .then(({ data }) => {
      const { success, message } = data || {};
      dispatch({ type: 'POST_MISCELLANEOUS_CHARGE_SUCCESS' });
      return { success, message };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: message || error.message || 'Something went wrong !!',
        top: 65
      });

      return { error };
    });
}

export const getMiscellaneousExpenses = () => (dispatch, getState) => {

  const { pageSize, pageNumber } = getState().sales.miscellaneous_charges.pagination || {};
  dispatch({ type: 'GET_MISCELLANEOUS_CHARGES_REQUEST' })

  return axios({
    method: 'get',
    url: '/api/v2/miscellaneous_charges',
    params: {
      per_page: pageSize || 25,
      page_number: pageNumber || 1
    }
  })
    .then(({ data }) => {
      const { success, miscellaneous_charges, miscellaneous_charges_count } = data || {};
      dispatch({
        type: 'GET_MISCELLANEOUS_CHARGES_SUCCESS',
        payload: {
          miscellaneous_charges_data: miscellaneous_charges,
          miscellaneous_charges_count: miscellaneous_charges_count,
        }
      });
      return { success };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: message || error.message || 'Something went wrong !!',
        top: 65
      });
      dispatch({ type: 'GET_MISCELLANEOUS_CHARGES_FAILED' })
      return { error };
    });
}

export const setPageNumberForMiscellanExp = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGE_NUMBER_MISCELLAN_EXP', payload: { pageNumber } });
}

export const setPageSizeForMiscellanExp = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGE_SIZE_MISCELLAN_EXP', payload: { pageSize } });
}

export const deleteMiscellaneousExpense = (id) => (dispatch, getState) => {

  return axios({
    method: 'delete',
    url: `/api/v2/miscellaneous_charges/${id}`,
  })
    .then(({ data }) => {
      const { success, message } = data || {};
      dispatch({ type: 'DELETE_MISCELLANEOUS_CHARGE_SUCCESS' });
      return { success, message };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: message || error.message || 'Something went wrong !!',
        top: 65
      });

      return { error };
    });
}

export const updateMiscellaneousExpense = ({ description, amount, charged_at, channel, id }) => (dispatch, getState) => {

  return axios({
    method: 'patch',
    url: `/api/v2/miscellaneous_charges/${id}`,
    params: {
      miscellaneous_charge: {
        description,
        amount,
        charged_at,
        channel
      }
    }
  })
    .then(({ data }) => {
      const { success, message } = data || {};
      dispatch({ type: 'UPDATE_MISCELLANEOUS_CHARGE_SUCCESS' });
      return { success };
    })
    .catch((error) => {
      const { response } = error || {};
      const { data } = response || {};
      const { message } = data || {};

      notification.error({
        message: message || error.message || 'Something went wrong !!',
        top: 65
      });

      return { error };
    });
}

export const getFilteredMarketPlaceData = (startDate, endDate) => (dispatch, getState) => {
  const { currentUser: { authToken } } = getState();
  dispatch({ type: 'GET_FILTERED_MARKET_PLACE_DATA_REQUEST' });

  return axios({
    method: 'get',
    url: `${process.env.AO_API_URL}/order/get-graph-data`,
    params: {
      startDate,
      endDate,
    },
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
  }).then(({ data }) => {
    return dispatch({ type: 'GET_FILTERED_MARKET_PLACE_DATA_SUCCESS', payload: data });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification['error']({
      message: 'Get Filtered Market Place Data',
      description: message || error.message || 'Something went wrong !!',
      top: 65
    });

    return dispatch({ type: 'GET_FILTERED_MARKET_PLACE_DATA_FAILED' });
  });
}

export const getFilteredMarketPlaceProducts = (startDate, endDate) => (dispatch, getState) => {
  const { currentUser: { authToken }, sales: { pagination } } = getState();
  dispatch({ type: 'GET_FILTERED_MARKET_PLACE_PROD_REQUEST' });
  const { pageNumber, pageSize } = pagination;

  return axios({
    method: 'get',
    url: `${process.env.AO_API_URL}/order/get-combined-data`,
    params: {
      startDate,
      endDate,
      pagination: JSON.stringify({
        pagenum: pageNumber,
        perpage: pageSize
      })
    },
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
  }).then(({ data }) => {
    return dispatch({ type: 'GET_FILTERED_MARKET_PLACE_PROD_SUCCESS', payload: data });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification['error']({
      message: 'Get Filtered Market Place Products',
      description: message || error.message || 'Something went wrong !!',
      top: 65
    });

    return dispatch({ type: 'GET_FILTERED_MARKET_PLACE_PROD_FAILED' });
  });
}

export const setDates = (startDate, endDate) => (dispatch, getState) => {
  return dispatch({ type: 'SET_DATES', payload: { startDate, endDate } });
}
