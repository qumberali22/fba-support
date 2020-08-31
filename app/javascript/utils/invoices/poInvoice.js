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
}

const generateSubscriptionInvoicePDF = ({
  invoiceNo,
  userName,
  totalOrders,
  totalPos = 0,
  totalReceived,
  totalShippedAmount,
  totalShippedUnits,
  totalReceivedAmount,
  totalOrderedAmount,
  totalWarehouseUnit,
  totalWarehouseAmount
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
  pdfDoc.text(userName, 40, 75);

  pdfDoc.text('Invoice No:', 40, 95);

  pdfDoc.setFontStyle('normal');
  pdfDoc.text(invoiceNo, 110, 95);

  const columns = [
    { title: 'Description', dataKey: 'description' },
    { title: 'Units', dataKey: 'quantity' },
    { title: 'Cost', dataKey: 'cost' }
  ];

  const arr = [
    {
      description: 'Total Pos',
      quantity: totalPos,
      cost: '--'
    },
    {
      description: 'Total Ordered Units',
      quantity: totalOrders,
      cost: formatAmount(totalOrderedAmount)
    },
    {
      description: 'Total Received Units',
      quantity: totalReceived,
      cost: formatAmount(totalReceivedAmount)
    },
    {
      description: 'Total Shipped Units',
      quantity: totalShippedUnits,
      cost: formatAmount(totalShippedAmount)
    },
    {
      description: 'Total Warehouse Units',
      quantity: totalWarehouseUnit,
      cost: formatAmount(totalWarehouseAmount)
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

export default (data) => {
  const pdfDoc = generateSubscriptionInvoicePDF(data);
  return pdfDoc.save('PO_INVOICE.pdf');
};