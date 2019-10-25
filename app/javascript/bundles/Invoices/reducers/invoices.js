import { findIndex } from 'lodash';
import { combineReducers } from 'redux';

const invoiceId = location.pathname.split('/react/invoices/')[1];

const initialState = {
  fetching: false,
  keyword: null,
  invoiceId,
  invoice: {
  },
  invoiceItems: [{
  }],
  chargeList: [{}]
};

const invoices = (state = initialState, action) => {
  switch (action.type) {
    case  'GET_INVOICE_REQUEST':
    case 'UPDATE_INVOICE_DATA_REQUEST':
    case 'UPDATE_INVOICE_ITEMS_COST_INCLUDED_REQUEST':
    case 'UPDATE_INVOICE_ITEM_PACK_QUANTITY_REQUEST':
    case 'UPDATE_INVOICE_ITEM_COST_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_INVOICE_FAILED': {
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
        invoiceItems[index].cost_price = costPrice;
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
    case 'UPDATE_INVOICE_DATA_SUCCESS': {
      let { invoice, chargeList } = state;

      const { payload } = action;
      const [key] = Object.keys(payload);

      const index = findIndex(chargeList, { _id: key });
      const charge = chargeList[index];

      chargeList[index].total = payload[key] * charge.price;

      return {
        ...state,
        fetching: false,
        chargeList,
        invoice: {
          ...invoice,
          ...action.payload
        }
      };
    }
    case 'UPDATE_KEYWORD_FILTER': {
      const { keyword } = action.payload;
      return {
        ...state,
        keyword
      };
    }

    default:
      return state;
  }
};

const invoicesReducer = combineReducers({ invoices });

export default invoicesReducer;
