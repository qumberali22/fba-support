const pendingPoStatus = [
  { key: 0, value: 'NO STATUS' },
  { key: 1, value: 'Order Submitted to Vendor' },
  { key: 2, value: 'Confirmed' },
  { key: 3, value: 'Pending Payment' },
  { key: 4, value: 'Order Pending Shipment with Vendor' },
  { key: 5, value: 'Order Shipped by Vendor(Invoice Retrieved)' },
  { key: 7, value: 'Inbound to Amazon FBA' },
  { key: 8, value: 'Completed' },
  // { key: 8, value: 'Order Cancelled' },
  { key: 9, value: 'Sent to Client for Approval' },
  { key: 10, value: 'Order Paid (Waiting on shipment/invoice)' },
  { key: 11, value: 'Order Pending at 3PL (Ready for Recon)' },
  { key: 12, value: 'Cancelled: Not Charged' },
  { key: 13, value: 'Cancelled: Refunded to Card' },
  { key: 14, value: 'Cancelled: Vendor Credit' },
  { key: 15, value: 'All' }

];

export default pendingPoStatus;
