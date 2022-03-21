import { combineReducers } from 'redux';
import affiliateAccountSettings from './affiliateAccountSettings';

const initialState = {
  loading: false,
  cardsLoading: false,
  cards: [],
  plans: [],
  default_card: '',
  subscription: {
    loading: false,
    active_subscription: {},
    cancelled_subscription: {},
    status: ''
  },
  invoice: {
    loading: false,
    invoices: [],
    total: 0,
    pageNo: 1,
    pageSize: 25,
    filters: [],
    sortOptions: {}
  },
  coupon_code: null,
  bankAccount: {
    loading: false
  },
  subscriptionLoading: false
};

const payment = (state = initialState, action) => {
  switch (action.type) {
    case 'CANCEL_SUBSCRIPTION_REQUEST':
    case 'SUBDCRIBE_TO_PLAN_REQUEST':
    case 'GET_SUBSCRIPTION_PLANS_REQUEST':
    case 'ADD_COUPON_REQUEST':
    case 'SAVE_MISC_REQUEST':
    case 'ACCESS_TOKEN_REQUEST':
    case 'INITIALIZE_LOADING_FOR_TOKEN_GENERATION': {
      return {
        ...state,
        loading: true
      };
    }
    case 'SAVE_MISC_SUCCESS':
    case 'SUBDCRIBE_TO_PLAN_FAILED':
    case 'SUBDCRIBE_TO_PLAN_SUCCESS':
    case 'GET_SUBSCRIPTION_PLANS_FAILED':
    case 'GET_SUBSCRIPTION_PLANS_SUCCESS':
    case 'ADD_COUPON_SUCCESS':
    case 'ADD_COUPON_FAILED':
    case 'ACCESS_TOKEN_SUCCESSFUL':
    case 'ACCESS_TOKEN_FAILED':
    case 'TERMINATE_LOADING_FOR_TOKEN_GENERATION': {
      return {
        ...state,
        loading: false,
        ...action.payload
      };
    }
    case 'RETRY_INVOICE_REQUEST': {
      return {
        ...state,
        subscriptionLoading: true
      }
    }
    case 'RETRY_INVOICE_SUCCESS':
    case 'RETRY_INVOICE_FAILED': {
      return {
        ...state,
        subscriptionLoading: false,
        ...action.payload
      }
    }
    case 'DELETE_CARD_SUCCESS':
    case 'DELETE_CARD_FAILED': {
      return {
        ...state,
        cardsLoading: false
      };
    }
    case 'UPDATE_CUSTOMER_DEFAULT_CARD_REQUEST': {
      return {
        ...state,
        cardsLoading: true,
      };
    }
    case 'UPDATE_CUSTOMER_DEFAULT_CARD_SUCCESS': {
      const { default_source } = action.payload;

      return {
        ...state,
        cardsLoading: false,
        default_card: default_source
      };
    }
    case 'UPDATE_CUSTOMER_DEFAULT_CARD_FAILED': {
      return {
        ...state,
        cardsLoading: false
      };
    }
    case 'GET_CUSTOMER_CARDS_REQUEST':
    case 'DELETE_CARD_REQUEST': {
      return {
        ...state,
        cardsLoading: true
      };
    }
    case 'GET_CUSTOMER_CARDS_SUCCESS': {
      const { cards, default_card } = action.payload;
      return {
        ...state,
        cardsLoading: false,
        cards,
        default_card
      };
    }
    case 'SAVE_MISC_FAILED':
    case 'CANCEL_SUBSCRIPTION_SUCCESS':
    case 'CANCEL_SUBSCRIPTION_FAILED': {
      return {
        ...state,
        loading: false
      };
    }
    case 'GET_CUSTOMER_CARDS_FAILED': {
      return {
        ...state,
        cardsLoading: false
      };
    }
    case 'CREATE_USER_CARD_FOR_PAYMENT_REQUEST': {
      return {
        ...state,
        loading: true
      };
    }
    case 'CREATE_USER_CARD_FOR_PAYMENT_SUCCESS': {
      return {
        ...state,
        loading: false
      };
    }
    case 'CREATE_USER_CARD_FOR_PAYMENT_FAILED': {
      return {
        ...state,
        loading: false
      };
    }
    case 'GET_SUBSCRIPTION_REQUEST': {
      return {
        ...state,
        subscription: {
          ...state.subscription,
          loading: true
        }
      };
    }
    case 'GET_SUBSCRIPTION_SUCCESS': {
      return {
        ...state,
        subscription: {
          loading: false,
          ...action.payload
        }
      };
    }
    case 'GET_SUBSCRIPTION_FAILED': {
      return {
        ...state,
        subscription: {
          ...state.subscription,
          loading: false
        }
      };
    }
    case 'GET_SUBSCRIPTION_FAILED_WITH_401': {
      return {
        ...state,
        subscription: {
          ...state.subscription,
          loading: false,
          status: 401
        }
      };
    }
    case 'GET_PAYMENT_INVOICE_REQUEST': {
      return {
        ...state,
        invoice: {
          ...state.invoice,
          loading: true
        }
      };
    }
    case 'GET_PAYMENT_INVOICE_SUCCESS': {
      return {
        ...state,
        invoice: {
          ...state.invoice,
          ...action.payload,
          loading: false
        }
      };
    }
    case 'DOWNLOAD_SHIPMENT_FAILED':
    case 'GET_PAYMENT_INVOICE_FAILED': {
      return {
        ...state,
        invoice: {
          ...state.invoice,
          loading: false
        }
      };
    }
    case 'SET_INVOICE_PAGE_NUMBER': {
      return {
        ...state,
        invoice: {
          ...state.invoice,
          ...action.payload
        }
      };
    }
    case 'SET_INVOICE_PAGE_SIZE': {
      return {
        ...state,
        invoice: {
          ...state.invoice,
          ...action.payload
        }
      };
    }
    case 'SET_FILTERS_PAYMENT_INVOICES': {
      return {
        ...state,
        invoice: {
          ...state.invoice,
          ...action.payload
        }
      };
    }
    case 'SET_SORT_OPTIONS_PAYMENT_INVOICES': {
      return {
        ...state,
        invoice: {
          ...state.invoice,
          ...action.payload
        }
      };
    }
    case 'DOWNLOAD_SHIPMENT_REQUEST': {
      return {
        ...state,
        invoice: {
          ...state.invoice,
          loading: true
        }
      };
    }
    case 'DOWNLOAD_SHIPMENT_SUCCESS': {
      return {
        ...state,
        invoice: {
          ...state.invoice,
          loading: false
        }
      };
    }
    case 'DELETE_ACCOUNT_REQUEST': {
      return {
        ...state,
        loading: true
      };
    }
    case 'DELETE_ACCOUNT_SUCCESS': {
      return {
        ...state,
        loading: false
      };
    }
    case 'DELETE_ACCOUNT_FAILED': {
      return {
        ...state,
        loading: false
      };
    }
    case 'ADD_BANK_ACCOUNT_WITH_INTUIT_REQUEST': {
      return {
        ...state,
        bankAccount: {
          ...state.bankAccount,
          loading: true
        }
      };
    }
    case 'ADD_BANK_ACCOUNT_WITH_INTUIT_FAILED':
    case 'ADD_BANK_ACCOUNT_WITH_INTUIT_SUCCESS': {
      return {
        ...state,
        bankAccount: {
          ...state.bankAccount,
          loading: false
        }
      };
    }
    default:
      return state;
  }
};

const paymentReducer = combineReducers({ payment, current_user: (state = initialState) => state, affiliateAccountSettings });

export default paymentReducer;
