export const ORDER_ITEM_STATES = {
  Pending: 0,
  PUSHED_TO_AO: 1,
  MATCH_NOT_FOUND: 2,
  NO_BILLING_ADDRESS: 3,
  SQS_ERROR: 4,
  SHIPPING_ADDRESS_MISSING: 5, //any issue in shipping address
  LESS_STOCK: 6, //seller does not have enough qty
  ITEM_OUT_OF_STOCK: 7, //viable offer not present
  OUT_OF_SELLING_QUANTITY_LIMIT: 8, //seller has some limit on qty for selling (e.g this is different from Less Quantity)
  PAYMENT_ERROR : 9, //card is not valid/ card no is not valid/ or any error due to which payment cannot be successful => Block Card
  LOSING_MONEY: 10, //at offer selection offer was viable but at checkout after amazon applied some taxes and shipping, it crosses the max_price
  DELIVERY_DATE_LIMIT_EXCEEDED: 11, //no shipping option present for current seller which is viable
  INTERNAL_SERVER_ERROR: 12, //AO crashed for some reason
  SIGN_IN_ERROR: 13, //AO cannot login due to some reason (account got locked by amazon/creds are wrong/OTP not valid etc) => Block Target Account
  SUPPLIER_ASIN_ISSUE: 14, //other variation of ASIN is present
  LICENSING_ERROR: 15, //some products needs license to purchase (cannot be done automatically)
  CHECKOUT_ERROR: 16, //for some reason after clicking on Place the order button at checkout, amazon crashed or order id not found
  OTHER_ERROR: 17, //some unknow error
  FULFILLED: 18, //successfully fulfilled to user.
  NON_ORDERABLE: 19, //Order is not orderable
  FULFILLED_BY_VA: 20, //Order marked completed by VA
  MATCH_NOT_VERIFIED: 21, //match not verified manually
  MATCH_VERIFIED: 22, //match verified manually
  ERROR_IN_ACKNOWLEDGEMENT: 23, //some error occured in acknowledgement
  ERROR_IN_GET_ASIN: 24, //some error occured in getting asin,
  API_ERROR: 25, //there is some error with API
  PURCHASE_PERMISSION_ISSUE: 26, //purchase permisions issues
  ERR_PROXY_CONNECTION_FAILED: 27, // proxy error
  MISSING_PURCHASING_ACCOUNT: 28, //purchasing account is blocked/not-available
  MULTIPLE_QUANTITY: 29, // multiple quantity found
  ERROR_IN_MATCH_VERIFICATION: 30, //some error occured in verification
  ALREADY_FULFILLED: 31, //order is already fulfilled,
  ORDER_STATUS_NOT_ACKNOWLEDGED : 32, //order status is not acknowledged
  MISSING_WAREHOUSE_ID : 33, // warehouse is not assign to amazon order
  SHIPPING_RATES_ERROR: 34, //error in getting shipping rates
  NEGATIVE_MAX_PRICE: 35, //negative maximum selling price
  SELECTOR_NOT_FOUND: 36, //selector not found
  ERROR_IN_OUTPUT_QUEUE: 37, //error in output queue processing
  ORDER_GOT_STUCK: 38, //order got stuck in ao
  NEGATIVE_AFTER_TAXES: 39, //offer get not viable after adding taxes
  MISSING_PROXY: 40, //proxy missing
  PROXY_ERROR: 41, //proxy error
  TWO_STEP_DISABLED: 42, //2 step disabled for amazon orders
  WRONG_BILLING_ADDRESS: 43, //error in billing address
  WRONG_SHIPPING_ADDRESS: 44, //error in shipping address
  MISSING_WALMART_COMMISSION: 45, //error in getting walmart commission
};

export const ORDER_ITEM_STATES_MESSAGES = {
  0: "Pending to be processed",
  1: "Pushed to AO",
  2: "Amazon product not found",
  3: "Missing credit card address",
  4: "AO Error",
  5: "Invalid shipping address over order",
  6: "Unable to fulfill complete quantity",
  7: "No offer found over amazon",
  8: "Seller quantity limit",
  9: "Payment issue with credit card",
  10: "Amazon order price is more then walmart price",
  11: "No shipping option present for seller account",
  12: "AO crashed",
  13: "AO cannot login",
  14: "Mutiple products found on Amazon against walmart product",
  15: "Products needs license",
  16: "Amazon Error",
  17: "Unknown error",
  18: "Order placed by Auto System",
  19: "Cannot place order",
  20: "Completed by virtual assistant",
  21: "Match not verified manually",
  22: "Match verified manually",
  23: "Some error occured in order acknowledgement",
  24: "Some error occured in finding product on Amazon",
  25: "AO Server Issues",
  26: "Purchasing Account Permisions Issues",
  27: "Proxy error",
  28: "Purchasing account is blocked/not-available",
  29: "Multiple quantity found",
  30: "Some error occured in verification",
  31: "Order already fulfilled",
  32: "Order status is not acknowledged",
  33: "warehouse is not assign to amazon order",
  34: "Error in getting shipping rates",
  35: "Negative maximum selling price",
  36: "Selector not found",
  37: "error in output queue processing",
  38: "order got stuck in ao",
  39: "offer get not viable after adding taxes",
  40: "proxy missing",
  41: "proxy error",
  42: "2 step disabled for amazon orders",
  43: "error in billing address",
  44: "error in shipping address",
  45: "error in getting walmart commission"
};

export const CARRIERS = {
  'fedex':'FedEx',
  'ups':'UPS',
  'usps':'USPS',
  'fed_ex':'FedEx'
}

export const SERVICES = {
  'fedex_ground':'Ground',
  'fedex_ground_home':'Ground Home',
  'ups_ground':'Ground',
  'usps_priority':'Priority',
  'usps_first_class':'First Class',
}

export const SERVICES_IDS = {
  'fedex_ground':392,
  'usps_priority':158,
  'usps_first_class':157,
  'fedex_ground_home':402,
}

export const WAREHOUSE = {
  '5': '1',
  '2849': '4',
  '1800': '7',
  '4514': '9'
}

export const PACKAGING_COST = 2;
