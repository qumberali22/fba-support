import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex } from 'lodash';
import { notification } from 'antd';

export const getUsers = () => (dispatch) => {
  dispatch({ type: 'GET_USERS_FOR_REMOVAL_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/invoices/users'
  }).then(({ data }) => dispatch({ type: 'GET_USERS_FOR_REMOVAL_INVOICES_SUCCESS', payload: data })).catch((error) => {
    notification.error({
      message: 'GET USERS FOR CUSTOMER INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_USERS_FOR_REMOVAL_INVOICES_FAILED' });
  });
};

export const getUserRemovalInvoices = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().removalInvoices.pagination;
  const { filters, sortOptions } = getState().removalInvoices;
  dispatch({ type: 'GET_REMOVAL_INVOICES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/removal_invoices/user_invoices',
    params: {
      page: (pageNumber || 1),
      per_page: (pageSize || 25),
      filters_hash: {
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    console.log('dasadsadsadsads',data);
    dispatch({ type: 'GET_REMOVAL_INVOICES_SUCCESS', payload: data });
  }).catch((error) => {
    notification.error({
      message: 'GET REMOVAL INVOICES',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_REMOVAL_INVOICES_FAILED' });
  });
};
