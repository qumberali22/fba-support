import axios from 'axios';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getUsers = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().adminUsers.pagination;
  const { filters, sortOptions } = getState().adminUsers;
  dispatch({ type: 'GET_USERS_FOR_ADMIN_DASHBOARD_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/affiliates',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    const { status, message } = data;
    if (status === 404) {
      notification.error({
        message: 'GET USERS',
        description: message,
        top: 65
      });
      return dispatch({ type: 'GET_USERS_FOR_ADMIN_DASHBOARD_FAILED' });
    }

    return dispatch({ type: 'GET_USERS_FOR_ADMIN_DASHBOARD_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET USERS',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_USERS_FOR_ADMIN_DASHBOARD_FAILED' });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_ADMIN_USERS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_ADMIN_USERS', payload: { pageSize } });
};

export const removeFromAffiliateManager = (userId) => (dispatch) => {
  dispatch({ type: 'REMOVE_FROM_AFFILIATE_MANAGER_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/affiliates',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    const { success, message } = data;
    if (!success) {
      notification.error({
        message: 'Remove From Affiliate Manager',
        description: message,
        top: 65
      });
      return dispatch({ type: 'REMOVE_FROM_AFFILIATE_MANAGER_FAILED' });
    }

    return dispatch({ type: 'REMOVE_FROM_AFFILIATE_MANAGER_SUCCESS' });
  }).catch((error) => {
    const { response } = error || {};
    const { data } = response || {};
    const { message } = data || {};

    notification.error({
      message: 'Remove From Affiliate Manager',
      description: error.message || message,
      top: 65
    });

    return dispatch({ type: 'REMOVE_FROM_AFFILIATE_MANAGER' });
  });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().adminUsers;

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

  dispatch({ type: 'SET_FILTERS_ADMIN', payload: { filters } });
};

// export const setSortOptions = (sortOptions) => (dispatch) => {
//   dispatch({ type: 'SET_SORT_OPTIONS_ADMIN_USERS', payload: { sortOptions } });
// };

export const setShowAffiliateFilter = (showAffiliate) => (dispatch, getState) => {
  const { filters } = getState().adminUsers;
  const filterIndex = findIndex(filters, { field: 'is_affiliate_manager' });
  if (filterIndex !== -1) {
    if (!showAffiliate) {
      filters.splice(filterIndex, 1);
    } else {
      filters[filterIndex].value = showAffiliate;
    }
  } else if (showAffiliate) {
    filters.push({ field: 'is_affiliate_manager', value: showAffiliate });
  }

  dispatch({ type: 'SET_FILTERS_ADMIN', payload: { filters } });
}

export const setRoleFilter = (roleId) => (dispatch, getState) => {
  const { filters } = getState().adminUsers;
  const filterIndex = findIndex(filters, { field: 'role_id' });
  if (filterIndex !== -1) {
    if (!roleId) {
      filters.splice(filterIndex, 1);
    } else {
      filters[filterIndex].value = roleId;
    }
  } else if (roleId) {
    filters.push({ field: 'role_id', value: roleId });
  }

  dispatch({ type: 'SET_FILTERS_ADMIN', payload: { filters } });
}

export const createAffliliateUser = (email, first_name, last_name) => (dispatch) => {
  dispatch({ type: 'ADD_AFFILIATE_USER' });

  return axios({
    method: 'post',
    url: '/api/v2/affiliates',
    params: {
      affiliate_manager: {
        email,
        first_name,
        last_name,
        password: Math.random().toString(36).substring(0, 10)
      }
    }
  }).then(({ data }) => {
    const { status, message } = data;
    if (status === 404) {
      notification.error({
        message: 'Add Affiliate',
        description: message,
        top: 65
      });
      return dispatch({ type: 'ADD_AFFILIATE_FAILED' });
    }

    notification.success({
      message: 'Add Affiliate',
      description: (message || 'User added successfully !'),
      top: 65
    });

    return dispatch({ type: 'ADD_AFFILIATE_SUCCESS' });
  }).catch((error) => {
    notification.error({
      message: 'Add Affiliate',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'ADD_AFFILIATE_FAILED' });
  });
}

export const getAffiliateCSVFile = (userId) => (dispatch) => {
  dispatch({ type: 'GET_CSV_FILE_REQUEST' });

  return axios({
    method: 'get',
    url: `/api/v2/affiliates/${userId}/generate_csv_for_affiliates`
  }).then(({ data }) => {
    const { status, file_url } = data;

    if (status !== 200) {
      notification.error({
        message: 'Generate URL',
        description: 'Unable to generate file',
        top: 65
      });
      return dispatch({ type: 'GET_CSV_FILE_FAILED' });
    }

    // window.open(`data:text/csv;charset=utf-8,${escape(data)}`);

    notification.success({
      message: 'Generate URL',
      description: 'Link generated successfully !',
      top: 65
    });

    return dispatch({ type: 'GET_CSV_FILE_SUCCESS', payload: { file_url } });
  }).catch((error) => {
    notification.error({
      message: 'Generate URL',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'GET_CSV_FILE_FAILED' });
  });
}

export const attachUsersToAffiliate = (affiliateId, userIdList) => (dispatch) => {
  dispatch({ type: 'ATTACH_USER_TO_AFFILIATE_REQUEST' });

  return axios({
    method: 'post',
    url: '/api/v2/affiliates/add_affiliates_to_manager',
    params: {
      affiliate_ids: userIdList,
      affiliate_manager_id: affiliateId
    }
  }).then(({ data }) => {
    const { status, message } = data;

    if (status !== 200) {
      notification.error({
        message: 'Attach Users to Affiliate',
        description: message,
        top: 65
      });
      return dispatch({ type: 'ATTACH_USER_TO_AFFILIATE_FAILED' });
    }

    notification.success({
      message: 'Attach Users to Affiliate',
      description: 'Completed successfully !',
      top: 65
    });

    return dispatch({ type: 'ATTACH_USER_TO_AFFILIATE_SUCCESS' });
  }).catch((error) => {
    notification.error({
      message: 'Attach Users to Affiliate',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'ATTACH_USER_TO_AFFILIATE_FAILED' });
  });
}
