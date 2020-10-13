const COMBINED_ORDER_PO_COLUMNS = [
  {
    headerName: 'UPC',
    field: 'upc',
    width: 110,
    exportRenderer: ({ value }) => value || 'N/A'
  },
  {
    headerName: 'Name',
    field: 'name',
    width: 300,
    exportRenderer: ({ value }) => value || 'N/A'
  },
  {
    headerName: 'Order Quantity',
    field: 'order_quantity',
    width: 100,
    exportRenderer: ({ value }) => ((value && (value > 0)) ? value : 'N/A')
  },
  {
    headerName: 'ASIN',
    field: 'asin',
    width: 110,
    exportRenderer: ({ value }) => value || 'N/A'
  },
  {
    headerName: 'SKUs',
    field: 'vendorskus',
    width: 180,
    exportRenderer: ({ value }) => value && value.length ? value.toString() : 'N/A'
  }
];

export default COMBINED_ORDER_PO_COLUMNS;
