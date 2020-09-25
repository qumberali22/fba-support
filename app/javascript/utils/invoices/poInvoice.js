import JsPDF from 'jspdf';
import 'jspdf-autotable';
import { round } from 'lodash'

const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
};

const generateSubscriptionInvoicePDF = ({
  invoice_number,
  name,
  order_cost,
  ordered_quantity,
  invoiced_cost,
  invoiced_quantity,
  warehouse_pending_quantity_in_units,
  warehouse_pending_cost_in_units,
  warehouse_received_cost_in_units,
  warehouse_received_quantity_in_units,
  shipped_to_amz_cost_in_units,
  shipped_to_amz_in_units,
  amz_received_cost_in_units,
  amz_received_quantity_in_units,
  charged_cost,
  charged_quantity,
  po_count
}) => {
  const pdfDoc = new JsPDF('p', 'pt', 'letter');
  const maxY = 765;

  pdfDoc.setDrawColor(0);
  pdfDoc.setFillColor(69, 194, 233);
  pdfDoc.rect(25, 25, 561, 15, 'F');

  pdfDoc.setFillColor(245, 245, 245);
  pdfDoc.rect(25, 40, 561, 100, 'F');

  pdfDoc.setFont('Times');
  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(name, 40, 75);

  pdfDoc.text('Invoice No:', 40, 95);

  pdfDoc.setFontStyle('normal');
  pdfDoc.text(invoice_number, 110, 95);

  const columns = [
    { title: '', dataKey: 'type' },
    { title: 'Description', dataKey: 'description' },
    { title: 'Units', dataKey: 'quantity' },
    { title: 'Cost', dataKey: 'cost' }
  ];

  const arr = [
    {
      type: '',
      description: 'Total Pos',
      quantity: po_count,
      cost: '--'
    },
    {
      type: 'Vendor',
      description: 'On Order',
      quantity: ordered_quantity,
      cost: formatAmount(order_cost)
    },
    {
      type: 'Vendor',
      description: 'On Invoice',
      quantity: invoiced_quantity,
      cost: formatAmount(invoiced_cost)
    },
    {
      type: 'Warehouse',
      description: 'Pending',
      quantity: warehouse_pending_quantity_in_units,
      cost: formatAmount(warehouse_pending_cost_in_units)
    },
    {
      type: 'Warehouse',
      description: 'Received',
      quantity: warehouse_received_quantity_in_units,
      cost: formatAmount(warehouse_received_cost_in_units)
    },
    {
      type: 'Warehouse',
      description: 'Shipped',
      quantity: shipped_to_amz_in_units,
      cost: formatAmount(shipped_to_amz_cost_in_units)
    },
    {
      type: '',
      description: 'Amazon Received',
      quantity: amz_received_quantity_in_units,
      cost: formatAmount(amz_received_cost_in_units)
    },
    {
      type: '',
      description: 'Charged',
      quantity: charged_quantity,
      cost: formatAmount(charged_cost)
    }
  ];

  const totalDataRows = arr.length;

  let tableHeight;
  pdfDoc.autoTable(columns, arr, {
    headStyles: {
      fillColor: [220, 220, 220],
      textColor: [0, 0, 0]
    },
    margin: { left: 25, right: 25 },
    columnStyles: {
      type: { cellWidth: 100 },
      discription: { cellWidth: 250 },
      quantity: { cellWidth: 60, halign: 'left' },
      cost: { cellWidth: 60, halign: 'left' }
    },
    startY: 200,
    styles: {
      overflow: 'linebreak',
      fontSize: 12,
      minCellHeight: 'auto',
      font: 'Times'
    },
    didParseCell(data) {
      if ((data.section === 'body')
            && (data.row.index >= totalDataRows)
              && (data.column.index === 0)) {
        data.cell.colSpan = 2;
      }

      if (data.section === 'body' && ['', undefined, null, NaN].includes(data.cell.raw)) {
        data.cell.styles.halign = 'center';
        data.cell.text = ['--'];
      }
    },
    didDrawCell(hookData) {
      const { row } = hookData;
      tableHeight = (row.y + row.height);
    }
  });

  return pdfDoc;
};

const generateDistroInvoicePDF = ({
  order_id,
  user,
  po_name,
  order_cost,
  ordered_quantity,
  invoiced_cost,
  invoiced_quantity,
  warehouse_pending_quantity_in_units,
  warehouse_pending_cost_in_units,
  warehouse_received_cost_in_units,
  warehouse_received_quantity_in_units,
  shipped_to_amz_cost_in_units,
  shipped_to_amz_in_units,
  amz_received_cost_in_units,
  amz_received_quantity_in_units,
  charged_cost,
  charged_quantity
}) => {
  const pdfDoc = new JsPDF('p', 'pt', 'letter');
  const maxY = 765;

  pdfDoc.setDrawColor(0);
  pdfDoc.setFillColor(69, 194, 233);
  pdfDoc.rect(25, 25, 561, 15, 'F');

  pdfDoc.setFillColor(245, 245, 245);
  pdfDoc.rect(25, 40, 561, 100, 'F');

  pdfDoc.setFont('Times');
  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('PO #:', 40, 75);

  pdfDoc.setFontStyle('normal');
  pdfDoc.text(po_name, 110, 75);

  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Order Id:', 40, 95);

  pdfDoc.setFontStyle('normal');
  pdfDoc.text(order_id, 110, 95);

  pdfDoc.setFontStyle('bold');
  pdfDoc.text('User: ', 40, 115);

  pdfDoc.setFontStyle('normal');
  pdfDoc.text(user && user.full_name && user.full_name.trim() ? user.full_name : 'N/A', 110, 115);

  const columns = [
    { title: '', dataKey: 'type' },
    { title: 'Description', dataKey: 'description' },
    { title: 'Units', dataKey: 'quantity' },
    { title: 'Cost', dataKey: 'cost' }
  ];

  const arr = [
    {
      type: 'Vendor',
      description: 'On Order',
      quantity: ordered_quantity,
      cost: formatAmount(order_cost)
    },
    {
      type: 'Vendor',
      description: 'On Invoice',
      quantity: invoiced_quantity,
      cost: formatAmount(invoiced_cost)
    },
    {
      type: 'Warehouse',
      description: 'Pending',
      quantity: warehouse_pending_quantity_in_units,
      cost: formatAmount(warehouse_pending_cost_in_units)
    },
    {
      type: 'Warehouse',
      description: 'Received',
      quantity: warehouse_received_quantity_in_units,
      cost: formatAmount(warehouse_received_cost_in_units)
    },
    {
      type: 'Warehouse',
      description: 'Shipped',
      quantity: shipped_to_amz_in_units,
      cost: formatAmount(shipped_to_amz_cost_in_units)
    },
    {
      type: '',
      description: 'Amazon Received',
      quantity: amz_received_quantity_in_units,
      cost: formatAmount(amz_received_cost_in_units)
    },
    {
      type: '',
      description: 'Charged',
      quantity: charged_quantity,
      cost: formatAmount(charged_cost)
    }
  ];

  const totalDataRows = arr.length;

  let tableHeight;
  pdfDoc.autoTable(columns, arr, {
    headStyles: {
      fillColor: [220, 220, 220],
      textColor: [0, 0, 0]
    },
    margin: { left: 25, right: 25 },
    columnStyles: {
      type: { cellWidth: 100 },
      discription: { cellWidth: 250 },
      quantity: { cellWidth: 60, halign: 'left' },
      cost: { cellWidth: 60, halign: 'left' }
    },
    startY: 200,
    styles: {
      overflow: 'linebreak',
      fontSize: 12,
      minCellHeight: 'auto',
      font: 'Times'
    },
    didParseCell(data) {
      if ((data.section === 'body')
            && (data.row.index >= totalDataRows)
              && (data.column.index === 0)) {
        data.cell.colSpan = 2;
      }

      if (data.section === 'body' && ['', undefined, null, NaN].includes(data.cell.raw)) {
        data.cell.styles.halign = 'center';
        data.cell.text = ['--'];
      }
    },
    didDrawCell(hookData) {
      const { row } = hookData;
      tableHeight = (row.y + row.height);
    }
  });

  return pdfDoc;
};

export const getPreviewForPDF = ({ data }) => {
  const pdfDoc = generateDistroInvoicePDF(data);
  const previewPDF = pdfDoc.output('datauristring');
  return previewPDF;
};

export default ({ data }) => {
  const pdfDoc = generateSubscriptionInvoicePDF(data);
  return pdfDoc.save('PO_INVOICE.pdf');
};
