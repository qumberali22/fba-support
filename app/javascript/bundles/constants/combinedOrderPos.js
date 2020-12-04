import { uniq } from 'lodash';
import { formatDefaultCurrency } from '../../utils/format';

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
    headerName: 'Vendor SKUs',
    field: 'vendorskus',
    width: 180,
    exportRenderer: ({ value }) => (value && value.length ? uniq(value).toString() : 'N/A')
  },
  {
    headerName: 'Order Quantity',
    field: 'order_quantity',
    width: 100,
    exportRenderer: ({ value }) => ((value && (value > 0)) ? value : 'N/A')
  },
  {
    headerName: 'Distro Cost',
    field: 'distro_cost',
    width: 100,
    exportRenderer: ({ value }) => ((value && (value.cost || value.cost === 0)) ? formatDefaultCurrency({ value: value.cost }) : 'N/A')
  },
  {
    headerName: 'Per Item Cost',
    field: 'pending_po_costs',
    width: 100,
    exportRenderer: ({ value }) => (value && value.length ? uniq(value).toString() : 'N/A')
  }
];

export default COMBINED_ORDER_PO_COLUMNS;
