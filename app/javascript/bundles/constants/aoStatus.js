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
  ERROR_IN_GET_ASIN: 24 //some error occured in getting asin
};

export const ORDER_ITEM_STATES_MESSAGES = {
  0: "Not in Queue",
  1: "Pused to AO",
  2: "Asin not Found",
  3: "Billing address missing",
  4: "Queue Error",
  5: "shipping address issue",
  6: "seller does not have enough qty",
  7: "offer not present",
  8: "seller quantity limit",
  9 : "card is not valid",
  10: "order price is more then walmart",
  11: "no shipping option",
  12: "AO crashed",
  13: "AO cannot login ",
  14: "Mutiple ASIN found",
  15: "products needs license",
  16: "order id not found",
  17: "un known error",
  18: "completed by AO",
  19: "Order is not orderable",
  20: "completed by VA",
  21: "match not verified manually",
  22: "match verified manually",
  23: "some error occured in acknowledgement",
  24: "some error occured in getting asin"
};
