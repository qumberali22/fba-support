/* eslint-disable import/no-extraneous-dependencies */
import axios from 'axios';
import { notification } from 'antd';

export const getSkus = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().profitCalculationManager.pagination;
  const { filters, sortOptions } = getState().profitCalculationManager;
  dispatch({ type: 'GET_SKUS_REQUEST_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/seller_skus/for_profit_calculation',
    params: {
      filters_hash: {
        pageNumber: (pageNumber || 1),
        limit: (pageSize || 25),
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    const { success, error } = data;
    if (success) {
      notification.success({
        message: 'Create Card',
        description: 'Card created successfully!',
        top: 65
      });
      return dispatch({ type: 'GET_SKUS_REQUEST_SUCCESS', success });
    }
    notification.error({
      message: 'Create Card',
      description: error,
      top: 65
    });
    return dispatch({ type: 'GET_SKUS_REQUESTT_FAILED', success });
  }).catch((error) => {
    notification.error({
      message: 'Create Card',
      description: error.message,
      top: 65
    });

    return dispatch({ type: 'GET_SKUS_REQUEST_FAILED' });
  });
};

export const initializeLoading = () => (dispatch) => {
  dispatch({ type: 'INITIALIZE_LOADING_FOR_TOKEN_GENERATION' });
};
