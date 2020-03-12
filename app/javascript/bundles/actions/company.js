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
  console.log("Object of create Company:",createObj);
  return axios({
    method: 'post',
    url: '/api/v2/companies',
    data: {
      company: JSON.stringify(createObj)
    }
  }).then(({ data }) => {
    console.log('Data fo Api /api/v2/companies', { data });
    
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
  // delete updateObj.addresses_attributes["addressable_type"];
  // delete updateObj.addresses_attributes["addressable_id"];
  // delete updateObj.addresses_attributes["created_at"];
  // delete updateObj.addresses_attributes["updated_at"];

  console.log("companyId:", companyId, "Object of update Company:", updateObj);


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

  export const updateCompanyForm = (updateObj) => (dispatch) => {
      return dispatch({ type: 'UPDATE_COMPANY_FORM_SUCCESS', payload: updateObj });
    }

export const removeCompany = (companyId) => (dispatch) => {
  console.log("removeCompany:",companyId);
    dispatch({ type: 'DELETE_COMPANY_REQUEST' });

  
    return axios({
      method: 'delete',
      url: `/api/v2/companies/${companyId}`,
    }).then(({ data }) => {
      const { success } = data;
      if (!success) {
        notification.error({
          message: 'Delete Company',
          description: 'Unable to delete company and its data associated to it.',
          top: 65
        });
      }
  
      return dispatch({ type: 'DELETE_COMPANY_SUCCESS' });
    }).catch((error) => {
      notification.error({
        message: 'Delete COMPANY',
        description: error.message,
        top: 65
      });
  
      return dispatch({ type: 'DELETE_COMPANY_FAILED' });
    });
};