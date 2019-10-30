import { findIndex } from 'lodash';
import { combineReducers } from 'redux';

const invoiceId = location.pathname.split('/react/invoices/')[1];

const initialState = {
  fetching: false,
  invoiceId,
  invoice: {
  },
  invoiceItems: [],
  chargeList: []
};

const invoices = (state = initialState, action) => {
  switch (action.type) {
    case 'UPDATE_INVOICE_REQUEST':
    case 'EMAIL_INVOICE_REQUEST':
    case  'GET_INVOICE_REQUEST':
    case 'UPDATE_CHARGE_REQUEST':
    case 'UPDATE_INVOICE_DATA_REQUEST':
    case 'UPDATE_INVOICE_ITEMS_COST_INCLUDED_REQUEST':
    case 'UPDATE_INVOICE_ITEM_PACK_QUANTITY_REQUEST':
    case 'UPDATE_INVOICE_ITEM_COST_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_INVOICE_FAILED':
    case 'EMAIL_INVOICE_SUCCESS':
    case 'EMAIL_INVOICE_FAILED':
    case 'UPDATE_INVOICE_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_INVOICE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'UPDATE_INVOICE_ITEM_COST_SUCCESS': {
      const { invoiceItems } = state;
      const { costPrice, vendorSku } = action.payload;

      const index = findIndex(invoiceItems, { vendor_sku: vendorSku });
      if (index >= 0) {
        invoiceItems[index].cost = costPrice;
      }

      return {
        ...state,
        fetching: false,
        invoiceItems
      };
    }
    case 'UPDATE_INVOICE_ITEM_PACK_QUANTITY_SUCCESS': {
      const { invoiceItems } = state;
      const { packQuantity, vendorSku } = action.payload;

      const index = findIndex(invoiceItems, { vendor_sku: vendorSku });
      if (index >= 0) {
        invoiceItems[index].pack_quantity = packQuantity;
      }

      return {
        ...state,
        fetching: false,
        invoiceItems
      };
    }
    case 'UPDATE_INVOICE_ITEMS_COST_INCLUDED_SUCCESS': {
      let { invoiceItems } = state;
      const { vendorSkuList } = action.payload;

      invoiceItems = invoiceItems.map((invoiceItem) => {
        const { vendor_sku } = invoiceItem;

        if (vendorSkuList.includes(vendor_sku)) {
          invoiceItem.include_cost = false;
        } else {
          invoiceItem.include_cost = true;
        }

        return invoiceItem;
      });

      return {
        ...state,
        fetching: false,
        invoiceItems
      };
    }
    case 'UPDATE_CHARGE': {
      const { chargeList } = state;
      const { charge } = action.payload;

      const newChargeList = [...chargeList];
      const index = findIndex(chargeList, { charge_type: charge.charge_type });
      newChargeList[index] = charge;

      return {
        ...state,
        fetching: false,
        chargeList: newChargeList
      };
    }
    case 'ADD_CHARGE': {
      const { charge } = action.payload;
      const { chargeList } = state;

      const newChargeList = [...chargeList, charge];

      return {
        ...state,
        chargeList: newChargeList
      };
    }
    case 'REMOVE_CHARGE': {
      const { charge_type } = action.payload;
      const { chargeList } = state;

      const index = findIndex(chargeList, { charge_type });
      chargeList.splice(index, 1);

      const newChargeList = [...chargeList];

      return {
        ...state,
        fetching: false,
        chargeList: newChargeList
      };
    }
    case 'UPDATE_INVOICE_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      };
    }
    case 'UPDATE_INVOICE_LOCAL_SUCCESS': {
      const { invoice } = state;

      return {
        ...state,
        fetching: false,
        invoice: {
          ...invoice,
          ...action.payload
        }
      };
    }

    default:
      return state;
  }
};

const invoicesReducer = combineReducers({ invoices });

export default invoicesReducer;
