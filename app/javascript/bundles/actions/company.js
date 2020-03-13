import axios from 'axios';
import ReactOnRails from 'react-on-rails';
import { findIndex, find } from 'lodash';
import { notification } from 'antd';

export const getCompanies = () => (dispatch, getState) => {

  const { companies } = getState().companies;
  dispatch({ type: 'GET_COMPANIES_REQUEST' });

  return axios({
    method: 'get',
    url: '/api/v2/companies/my_company',
    params: {}
  })
    .then(({ data }) => {
      return dispatch({ type: 'GET_COMPANIES_SUCCESS', payload: data });
    })
    .catch(error => {
      notification['error']({
        message: 'Get data for companies',
        description: error.message,
        top: 65
      });

      return dispatch({ type: 'GET_COMPANIES_FAILED' });
    });
};
export const createCompany = (createObj) => (dispatch) => {
  dispatch({ type: 'CREATE_COMPANY_REQUEST' });
  return axios({
    method: 'post',
    url: '/api/v2/companies',
    data: {
      company: createObj
    }
  }).then(({ data }) => {
    
    return dispatch({ type: 'CREATE_COMPANY_SUCCESS' });
  }).catch((error) => {
      notification.error({
      message: 'Get Companies',
      description: error.message,
      top: 65
    });
    return dispatch({ type: 'CREATE_COMPANY_FAILED' });
    });
  }

export const updateCompany = (companyId, updateObj) => (dispatch) => {
  dispatch({ type: 'UPDATE_COMPANY_REQUEST' });
    return axios({
      method: 'patch',
      url: `/api/v2/companies/${companyId}`,
      data: {
        company: updateObj
      }
    }).then(({ data }) => {
      return dispatch({ type: 'UPDATE_COMPANY_SUCCESS' });
    }).catch((error) => {
      notification.error({
        message: 'Get Companies',
        description: error.message,
        top: 65
      });
  
      return dispatch({ type: 'UPDATE_COMPANY_FAILED' });
    });
  }