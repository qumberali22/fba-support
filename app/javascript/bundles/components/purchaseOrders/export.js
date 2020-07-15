import xlsx from 'xlsx';
import { get } from 'lodash';

const columns = [
  {
    name: 'Customer',
    dataKey: 'customer'
  },
  {
    name: 'PO #',
    dataKey: 'pending_po_index.po_code'
  },
  {
    name: 'Product Name',
    dataKey: 'vendortitle'
  },
  {
    name: 'Seller SKU',
    dataKey: 'sku'
  },
  {
    name: 'ASIN',
    dataKey: 'asin'
  },
  {
    name: 'Vendor SKU',
    dataKey: 'vendor_sku'
  },
  {
    name: 'Status',
    dataKey: 'status'
  },
  {
    name: "PO Status",
    dataKey: "status"
  },
  {
    name: 'Created',
    dataKey: 'created_at'
  },
  {
    name: 'Vendor',
    dataKey: 'vendor'
  },
  {
    name: 'Bundle Quantity',
    dataKey: 'bundle_quantity'
  },
  {
    name: 'Ordered Quantity',
    dataKey: 'order_quantity'
  },
  {
    name: 'Received Quantity',
    dataKey: 'received_quantity'
  },
  {
    name: 'Shipped Packs Quantity',
    dataKey: 'shipped_to_amz'
  },
  {
    name: 'Paid Quantity',
    dataKey: 'paid_qty',
  },
  {
    name: 'Confirmed Quantity',
    dataKey: 'confirmed_qty'

  },
  {
    name: 'Order Id',
    dataKey: 'order_id'
  },
  {
    name: 'Unit Cost',
    dataKey: 'cost'
  },
  {
    name: 'Order Cost',
    dataKey: 'order_cost'
  },
  {
    name: 'Confirmed Cost',
    dataKey: 'confirmed_cost'
  },
  {
    name: 'Date',
    dataKey: 'created_at'
  },
  {
    name: 'Tracking #',
    dataKey: 'pending_po_index.tracking_number'
  },
  {
    name: 'Invoice #',
    dataKey: 'pending_po_index.invoice_number'
  },
  {
    name: 'Vendor Invoice',
    dataKey: 'pending_po_index.invoice_file.url'
  },
  {
    name: 'Labeling Fee',
    dataKey: 'lebeling_fee'
  },
  {
    name: 'Bubble Fee',
    dataKey: 'bubble_fee'
  },
  {
    name: 'Polybag Fee',
    dataKey: 'polybag_fee'
  },
  {
    name: 'Bundle Fee',
    dataKey: 'bundle_fee'
  },
  {
    name: 'Box Fee',
    dataKey: 'box_fee'
  },
  {
    name: 'Date invoiced',
    dataKey: 'date_invoiced'
  },
  {
    name: 'Remaining',
    dataKey: 'remained'
  }
];

export const exportData = ({ gridData }) => {
  const xlsxData = [];
  gridData.forEach((data) => {
    const row = [];

    columns.forEach(({ dataKey }, index) => {
      if (dataKey == 'status' && index == 6) {
        row.push(data[dataKey] ? 'Active' : 'Inactive');
      }
      else if (dataKey === 'pending_po_index.po_code') {
        const po_code = get(data, dataKey, 'N/A') || get(data, 'pending_po_index.po_name', 'N/A');
        row.push(po_code);
      } else {
        row.push(get(data, dataKey, 'N/A'));
      }
    });

    xlsxData.push(row);
  });

  const head = [];
  columns.forEach(({ name }) => head.push(name));
  xlsxData.unshift(head);

  const worksheet = xlsx.utils.aoa_to_sheet(xlsxData);
  const new_workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(new_workbook, worksheet, "Pending Purchase Orders");

  xlsx.writeFile(new_workbook, 'data.xlsx');
}