import { combineReducers } from "redux";

const initialState = {
  company: [],
  loading: false,
  updateObj: {
    name: '',
    addressline1: '',
    addressline2: '',
    city: '',
    zipcode: '',
    state_or_province: ''
  }
};

const companies = (state = initialState, action) => {
  switch (action.type) {
    case 'UPDATE_COMPANY_REQUEST':
    case 'GET_COMPANIES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'UPDATE_COMPANY_FORM_SUCCESS': {
      return {
        ...state,
        updateObj: {
          ...state.updateObj,
          ...action.payload
        }
      };
    }

    case 'UPDATE_COMPANY_SUCCESS':
    case 'UPDATE_COMPANY_FAILED':
    case 'GET_COMPANIES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'UPDATE_COMPANIES_REQUEST': {
      return {
        ...state
      };
    }
    case 'GET_COMPANIES_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    default:
      return state;
  }
};
const CompanyReducer = combineReducers({ companies });
export default CompanyReducer;
