/* eslint-disable import/no-extraneous-dependencies */
import axios from 'axios';
import { notification } from 'antd';

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_PROFIT_CALCULATION_MANAGER_INVOICES', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FOR_PROFIT_CALCULATION_MANAGER_INVOICES', payload: { pageSize } });
};
