import JsPDF from 'jspdf';
import 'jspdf-autotable';
import { round, extend } from 'lodash'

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

const getMappedInvoiceItems = ({
  pendingPos,
  isPdfSimple,
  isSubChargeSkipped
}) => {
  const mappedData = pendingPos.map((invoiceItem) => {
    const {
      vendoritem,
      cost,
      order_quantity: orderQuantity,
      order_cost: orderCost,
      warehouse_received_cost_in_units: warehouseReceivedCost,
      warehouse_received_quantity_in_units: warehouseReceivedQuantity
    } = invoiceItem;
    const {
      upc,
      vendorasin,
      seller_sku: sellerSku
    } = vendoritem;
    let {
      vendorsku: vendorSku,
      vendor: vendorName
    } = vendoritem;
    let title;

    if (sellerSku && sellerSku.item_name) {
      title = sellerSku.item_name;
    } else if (vendorasin && vendorasin.name) {
      title = vendorasin.name;
    } else if (vendoritem && vendoritem.vendortitle) {
      title = vendoritem.vendortitle;
    } else {
      title = 'N/A';
    }

    vendorSku = vendorSku || '--';
    vendorName = vendorName || '--';
    const tableRow = {
      title,
      vendorSku: `${vendorSku}\n${upc || '--'}`,
      vendorName,
      cost: `${formatAmount(cost)}`,
      orderQuantity: (orderQuantity || 0),
      orderCost: `${formatAmount(orderCost)}`
    };
    if (isPdfSimple) {
      extend(tableRow, {
        warehouseReceivedQuantity: (warehouseReceivedQuantity || 0),
        warehouseReceivedCost: `${formatAmount(warehouseReceivedCost)}`
      });
    }
    return tableRow;
  });

  let totalOrder = 0.0;
  let totalReceived = 0.0;
  pendingPos.map((invoiceItem) => {
    const {
      order_cost: orderCost,
      warehouse_received_cost_in_units: warehouseReceivedCost
    } = invoiceItem;
    if (!isNaN(Number(orderCost))) {
      totalOrder += round(Number(orderCost), 2);
    } else {
      totalOrder += 0.0;
    }

    if (isPdfSimple) {
      if (!isNaN(Number(warehouseReceivedCost))) {
        totalReceived += round(Number(warehouseReceivedCost), 2);
      } else {
        totalReceived += 0.0;
      }
    }
  });

  if (!isPdfSimple) {
    if (isSubChargeSkipped) {
      return [mappedData, totalOrder];
    }
    const cardSubCharge = totalOrder * 3.5 * 0.01;
    return [mappedData, totalOrder, cardSubCharge];
  }
  const totalDifference = totalOrder - totalReceived;
  return [mappedData, totalOrder, totalReceived, totalDifference];
};

const getMappedInvoiceItemsForCreditMemoInvoice = ({
  poData
}) => {
  let {
    order_cost: orderCost,
    warehouse_received_cost_in_units: warehouseReceivedCost
  } = poData;
  const data = [{
    description: 'Order Cost',
    amount: formatAmount(orderCost)
  }, {
    description: 'Received Cost',
    amount: `${formatAmount(warehouseReceivedCost)}`
  }];

  let result = 0.0;
  if (!isNaN(Number(warehouseReceivedCost))) {
    warehouseReceivedCost = round(Number(warehouseReceivedCost), 2);
  } else {
    warehouseReceivedCost = 0.0;
  }

  if (!isNaN(Number(orderCost))) {
    orderCost = round(Number(orderCost), 2);
  } else {
    orderCost = 0.0;
  }
  result = orderCost - warehouseReceivedCost;
  return [data, result];
};

const generateCreditMemoPDF = (poData) => {
  const {
    order_id: orderId,
    user,
    po_name: poName
  } = poData;
  const pdfDoc = new JsPDF('p', 'pt', 'letter');
  const maxY = 765;

  pdfDoc.setDrawColor(0);
  pdfDoc.setFillColor(69, 194, 233);
  pdfDoc.rect(25, 25, 561, 15, 'F');

  pdfDoc.setFillColor(245, 245, 245);
  pdfDoc.rect(25, 40, 561, 100, 'F');

  const imageDat = 'data:image/png;base64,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';

  pdfDoc.addImage(imageDat, 'PNG', 33, 67, 35, 25);

  pdfDoc.setFont('Times');
  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Daily Distro', 75, 75);

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(['PO #:', 'OrderID:'], 400, 90);

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(['223 Veterans blvd', 'Carlstadt NJ 07072', '2012557995'], 75, 90);
  pdfDoc.text([poName, orderId], 450, 90);

  pdfDoc.line(25, 175, 585, 175);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BILL TO', 25, 170);

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(user && user.full_name && user.full_name.trim() ? `${user.full_name} - ${user.company.name || 'N/A'}` : 'N/A', 25, 185);

  let [mappedData, subTotal] = getMappedInvoiceItemsForCreditMemoInvoice({
    poData
  });

  const columns = [
    { title: 'Description', dataKey: 'description' },
    { title: 'Amount', dataKey: 'amount' }
  ];

  const totalDataRows = mappedData.length;

  let tableHeight;
  pdfDoc.autoTable(columns, mappedData, {
    headStyles: {
      fillColor: [69, 194, 233]
    },
    margin: { left: 25, right: 25 },
    startY: 250,
    styles: {
      overflow: 'linebreak',
      fontSize: 11,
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

  tableHeight += 40;

  const balanceDue = subTotal || 0.0;
  const formattedBalanceDue = `${formatAmount(balanceDue)}`;

  pdfDoc.line(370, tableHeight, maxY, tableHeight);

  pdfDoc.setFontSize(13);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('EXTRA CHARGED', 500, tableHeight + 19, 'right');
  pdfDoc.text(formattedBalanceDue, 525, tableHeight + 19);

  pdfDoc.line(370, (tableHeight + 30), maxY, (tableHeight + 30));

  return {
    pdfDoc,
    balanceDue
  };
};

const generateCombinedOrdersPDF = (pendingPoData, isPdfSimple, isSubChargeSkipped) => {
  const {
    order_id: orderId,
    user,
    po_name: poName,
    pending_pos: pendingPos
  } = pendingPoData;
  const pdfDoc = new JsPDF('p', 'pt', 'letter');
  const maxY = 765;

  pdfDoc.setDrawColor(0);
  pdfDoc.setFillColor(69, 194, 233);
  pdfDoc.rect(25, 25, 561, 15, 'F');

  pdfDoc.setFillColor(245, 245, 245);
  pdfDoc.rect(25, 40, 561, 100, 'F');

  const imageDat = 'data:image/png;base64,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';

  pdfDoc.addImage(imageDat, 'PNG', 33, 67, 35, 25);

  pdfDoc.setFont('Times');
  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Daily Distro', 75, 75);

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(['PO #:', 'OrderID:'], 400, 90);

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(['223 Veterans blvd', 'Carlstadt NJ 07072', '2012557995'], 75, 90);
  pdfDoc.text([poName, orderId], 450, 90);

  pdfDoc.line(25, 175, 585, 175);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BILL TO', 25, 170);

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(user && user.full_name && user.full_name.trim() ? `${user.full_name} - ${user.company.name || 'N/A'}` : 'N/A', 25, 185);

  let mappedData;
  let subTotalOrder;
  let cardSubCharge;

  let subTotalReceived;
  let totalDifference;

  if (!isPdfSimple) {
    [mappedData, subTotalOrder, cardSubCharge] = getMappedInvoiceItems({
      pendingPos,
      isPdfSimple,
      isSubChargeSkipped
    });
  } else {
    [mappedData, subTotalOrder, subTotalReceived, totalDifference] = getMappedInvoiceItems({
      pendingPos,
      isPdfSimple
    });
  }

  const columns = [
    { title: 'Description', dataKey: 'title', colSpan: 2 },
    { title: 'Vendor SKU\nUPC', dataKey: 'vendorSku' },
    { title: 'Vendor', dataKey: 'vendorName' },
    { title: 'Cost/Unit', dataKey: 'cost' },
    { title: 'Quantity', dataKey: 'orderQuantity' },
    { title: 'Cost', dataKey: 'orderCost' }
  ];

  if (isPdfSimple) {
    columns.push({
      title: 'Quantity', dataKey: 'warehouseReceivedQuantity'
    }, {
      title: 'Cost', dataKey: 'warehouseReceivedCost'
    });
  }

  const totalDataRows = pendingPos.length;

  if (isPdfSimple) {
    pdfDoc.setFillColor(255, 144, 43);
    pdfDoc.rect(364, 230, 112, 19, 'F');

    pdfDoc.setFontSize(9);
    pdfDoc.setFontStyle('bold');
    pdfDoc.setTextColor(255, 255, 255);
    pdfDoc.text('Order', 368, 242);

    pdfDoc.setTextColor(0, 0, 0);
    pdfDoc.setFillColor(255, 255, 15);
    pdfDoc.rect(476, 230, 112, 19, 'F');
    pdfDoc.text('Received', 479, 242);
  } else {
    pdfDoc.setFillColor(255, 144, 43);
    pdfDoc.rect(459, 230, 126, 19, 'F');

    pdfDoc.setFontSize(11);
    pdfDoc.setFontStyle('bold');
    pdfDoc.setTextColor(255, 255, 255);
    pdfDoc.text('Order', 465, 242);
  }

  let tableHeight;
  let balanceDueForOrder;
  let balanceDueForReceived;
  pdfDoc.autoTable(columns, mappedData, {
    headStyles: {
      fillColor: [69, 194, 233]
    },
    margin: { left: 25, right: 25 },
    columnStyles: {
      title: { cellWidth: isPdfSimple ? 120 : 170 },
      vendorSku: { cellWidth: isPdfSimple ? 70 : 100 },
      vendorName: { cellWidth: 95 },
      cost: { cellWidth: isPdfSimple ? 50 : 65 },
      orderQuantity: { cellWidth: isPdfSimple ? 50 : 55 },
      orderCost: { cellWidth: isPdfSimple ? 60 : 69 },
      warehouseReceivedQuantity: { cellWidth: 50 },
      warehouseReceivedCost: { cellWidth: 60 }
    },
    startY: 250,
    styles: {
      overflow: 'linebreak',
      fontSize: isPdfSimple ? 8 : 10,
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
      const { cell, column, section } = data;
      if (section === 'head') {
        if (column.dataKey === 'orderCost' || column.dataKey === 'orderQuantity') {
          cell.styles.fillColor = [255, 144, 43];
        } else if (column.dataKey === 'warehouseReceivedQuantity' || column.dataKey === 'warehouseReceivedCost') {
          cell.styles.fillColor = [255, 255, 0];
          cell.styles.textColor = [0, 0, 0];
        } else {
          // cell.styles.textColor = [0, 0, 0];
        }
      }
    },
    didDrawCell(hookData) {
      const { row } = hookData;
      tableHeight = (row.y + row.height);
    }
  });

  if (isPdfSimple) {
    balanceDueForOrder = subTotalOrder || 0.0;
    balanceDueForReceived = subTotalReceived || 0.0;
  } else {
    balanceDueForOrder = subTotalOrder || 0.0;
    if (!isSubChargeSkipped) {
      balanceDueForOrder += cardSubCharge || 0.0;
    }
  }

  tableHeight += 40;

  if (!isPdfSimple) {
    const formattedSubTotal = formatAmount(subTotalOrder);
    const formattedBalanceDue = formatAmount(balanceDueForOrder);
    let stripeFees;
    if (!isSubChargeSkipped) {
      stripeFees = formatAmount(cardSubCharge);
    }

    const aggregateValueList = [
      formattedSubTotal
    ];

    const aggregateColumnList = [
      'TOTAL'
    ];

    if (!isSubChargeSkipped) {
      aggregateValueList.push(stripeFees);
      aggregateColumnList.push('CREDIT CARD SURCHARGE (3.5%)');
    }

    pdfDoc.setFontSize(12);
    pdfDoc.setFontStyle('normal');
    pdfDoc.setTextColor(0, 0, 0);

    let i = 0;
    while (i < aggregateColumnList.length) {
      const key = aggregateColumnList[i];
      const value = aggregateValueList[i];
      pdfDoc.text(key, 510, tableHeight, 'right');
      pdfDoc.text(value, 535, tableHeight);

      tableHeight += 15;

      if (tableHeight >= maxY) {
        pdfDoc.addPage();
        tableHeight = 25;
      }

      i += 1;
    }

    pdfDoc.line(380, tableHeight, maxY, tableHeight);

    pdfDoc.setFontSize(15);
    pdfDoc.setFontStyle('bold');
    pdfDoc.text('BALANCE DUE', 500, tableHeight + 20, 'right');
    pdfDoc.text(formattedBalanceDue, 525, tableHeight + 20);

    pdfDoc.line(380, (tableHeight + 30), maxY, (tableHeight + 30));
  } else {
    const formattedBalanceDueForOrder = formatAmount(balanceDueForOrder);
    const formattedBalanceDueForReceived = formatAmount(balanceDueForReceived);
    const formattedTotalDifference = formatAmount(totalDifference);

    const aggregateValueList = [
      formattedBalanceDueForOrder,
      formattedBalanceDueForReceived
    ];

    const aggregateColumnList = [
      'TOTAL (ORDERS)', 'TOTAL (RECEIVED)'
    ];

    pdfDoc.setFontSize(13);
    pdfDoc.setFontStyle('bold');
    pdfDoc.setTextColor(0, 0, 0);

    let i = 0;
    while (i < aggregateColumnList.length) {
      const key = aggregateColumnList[i];
      const value = aggregateValueList[i];
      pdfDoc.text(key, 510, tableHeight, 'right');
      pdfDoc.text(value, 535, tableHeight);

      tableHeight += 20;

      if (tableHeight >= maxY) {
        pdfDoc.addPage();
        tableHeight = 25;
      }

      i += 1;
    }

    pdfDoc.line(450, tableHeight, maxY, tableHeight);

    pdfDoc.setFontSize(15);
    pdfDoc.setFontStyle('bold');
    pdfDoc.text('Total', 500, tableHeight + 20, 'right');
    pdfDoc.text(formattedTotalDifference, 525, tableHeight + 20);

    pdfDoc.line(450, (tableHeight + 30), maxY, (tableHeight + 30));
  }
  return {
    pdfDoc,
    balanceDue: balanceDueForOrder
  };
};

export const getPreviewForPDF = ({ pendingPoData, isPdfSimple, isSkipSurcharge }) => {
  const { pdfDoc, balanceDue } = generateCombinedOrdersPDF(pendingPoData, isPdfSimple, isSkipSurcharge);
  const previewPDF = pdfDoc.output('datauristring');
  return { previewPDF, balanceDue };
};

export const updatePdfPreview = ({ pendingPoData, isPdfSimple, isSubChargeSkipped }) => {
  const { pdfDoc, balanceDue } = generateCombinedOrdersPDF(pendingPoData, isPdfSimple, isSubChargeSkipped);
  const previewPDF = pdfDoc.output('datauristring');
  return { previewPDF, balanceDue };
};

export const getPreviewForCreditMemoPDF = ({ pendingPoData }) => {
  const { pdfDoc, balanceDue } = generateCreditMemoPDF(pendingPoData);
  const previewPDF = pdfDoc.output('datauristring');
  return { previewPDF, balanceDue };
};

export default ({ data }) => {
  const pdfDoc = generateSubscriptionInvoicePDF(data);
  return pdfDoc.save('PO_INVOICE.pdf');
};
