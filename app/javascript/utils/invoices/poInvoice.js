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

const getMappedInvoiceItemsForSales = ({
  pendingPos,
  isPdfSimple,
  isSubChargeSkipped
}) => {

  let validProducts = [];
  validProducts = pendingPos.filter((invoiceItem) => {
    const { order_quantity } = invoiceItem;
    if (order_quantity > 0) {
      return invoiceItem;
    }
  });

  let tableRow = {};

  let totalOrder = 0.0;
  let totalReceived = 0.0;
  let totalDifference = 0.0;
  let mappedData = []

  if (validProducts.length == 0) {
    const defaultData = {
      title: '',
      cost: '$0.00',
      vendorName: '',
      vendorSku: '--\n--',
      warehouseReceivedCost: '$0.00',
      warehouseReceivedQuantity: 0
    }
    extend(tableRow, defaultData);
    mappedData.push(tableRow);
  } else if (validProducts.length > 0) {

    mappedData = validProducts.map((invoiceItem) => {

      const {
        upc: UPC,
        vendoritem,
        vendor_sku,
        cost,
        order_quantity: orderQuantity,
        order_cost: orderCost,
      } = invoiceItem;
      const {
        upc,
        vendorasin,
        seller_sku: sellerSku
      } = vendoritem || {};
      let {
        vendorsku: vendorSku,
        vendor: vendorName
      } = vendoritem || {};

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

      vendorSku = vendor_sku || vendorSku || '--';
      vendorName = vendorName || '--';
      const tableRow = {
        title,
        vendorSku: `${vendorSku}\n${UPC || upc || '--'}`,
        vendorName,
        cost: `${formatAmount(cost)}`
      };
      if (isPdfSimple) {
        extend(tableRow, {
          warehouseReceivedQuantity: (warehouseReceivedQuantity || 0),
          warehouseReceivedCost: `${formatAmount(warehouseReceivedCost)}`
        });
      } else {
        extend(tableRow, {
          orderQuantity: (orderQuantity || 0),
          orderCost: `${formatAmount(orderCost)}`
        });
      }
      return tableRow;
    });

    validProducts.map((invoiceItem) => {
      const {
        order_cost: orderCost,
      } = invoiceItem;
      if (!isNaN(Number(orderCost))) {
        totalOrder += round(Number(orderCost), 2);
      } else {
        totalOrder += 0.0;
      }
    });

    if (!isPdfSimple) {
      if (isSubChargeSkipped) {
        return [mappedData, totalOrder];
      }
      const cardSubCharge = totalOrder * 3.5 * 0.01;
      return [mappedData, totalOrder, cardSubCharge];
    }
    totalDifference = totalOrder - totalReceived;
  }
  return [mappedData, totalOrder, totalReceived, totalDifference];
};

const getMappedInvoiceItemsForInvoice = ({
  pendingPos,
  isPdfSimple,
  isSubChargeSkipped
}) => {

  let validProducts = [];
  validProducts = pendingPos && pendingPos.filter((invoiceItem) => {
    const { warehouse_received_quantity_in_units } = invoiceItem;
    if (warehouse_received_quantity_in_units > 0) {
      return invoiceItem;
    }
  });

  let tableRow = {};

  let totalOrder = 0.0;
  let totalReceived = 0.0;
  let totalDifference = 0.0;
  let mappedData = []

  if (validProducts.length == 0) {
    const defaultData = {
      title: '',
      cost: '$0.00',
      vendorName: '',
      vendorSku: '--\n--',
      warehouseReceivedCost: '$0.00',
      warehouseReceivedQuantity: 0
    }
    extend(tableRow, defaultData);
    mappedData.push(tableRow);
  } else if (validProducts.length > 0) {

    mappedData = validProducts.map((invoiceItem) => {

      const {
        item_name,
        received_cost,
        unit_cost,
        upc: UPC,
        vendor_sku,
        vendor,
        // warehouse_received_quantity_in_units,
        vendoritem: vendoritem,
        cost,
        order_quantity: orderQuantity,
        unit_cost: unitCost,
        received_cost: warehouseReceivedCost2,
        warehouse_received_quantity_in_units: warehouseReceivedQuantity,
        warehouse_received_cost_in_units: warehouseReceivedCost
      } = invoiceItem;
      const {
        upc,
        vendorasin,
        seller_sku: sellerSku
      } = vendoritem || {};
      let {
        vendorsku: vendorSku,
        vendor: vendorName
      } = vendoritem || {};

      let title;

      if (item_name || sellerSku && sellerSku.item_name) {
        title = item_name || sellerSku.item_name;
      } else if (item_name || vendorasin && vendorasin.name) {
        title = item_name || vendorasin.name;
      } else if (item_name || vendoritem && vendoritem.vendortitle) {
        title = item_name || vendoritem.vendortitle;
      } else {
        title = 'N/A';
      }

      vendorSku = vendor_sku || vendorSku || '--';
      vendorName = vendor.name || vendorName || '--';
      const tableRow = {
        title,
        vendorSku: `${vendorSku}\n${UPC || upc || '--'}`,
        vendorName,
        cost: `${formatAmount(cost || unitCost)}`
      };
      if (isPdfSimple) {
        extend(tableRow, {
          warehouseReceivedQuantity: (warehouseReceivedQuantity || 0),
          warehouseReceivedCost: `${formatAmount(warehouseReceivedCost ? warehouseReceivedCost : warehouseReceivedCost2)}`
        });
      } else {
        extend(tableRow, {
          orderQuantity: (orderQuantity || 0),
          orderCost: `${formatAmount(warehouseReceivedCost)}`
        });
      }
      return tableRow;
    });

    validProducts.map((invoiceItem) => {
      const {
        unit_cost: orderCost,
        warehouse_received_cost_in_units: warehouseReceivedCost,
        received_cost: warehouseReceivedCost2
      } = invoiceItem;

      if (!isNaN(Number(orderCost))) {
        totalOrder += round(Number(orderCost), 2);
      } else {
        totalOrder += 0.0;
      }

      if (isPdfSimple) {
        if (!isNaN(Number(warehouseReceivedCost ? warehouseReceivedCost : warehouseReceivedCost2))) {
          totalReceived += round(Number(warehouseReceivedCost ? warehouseReceivedCost : warehouseReceivedCost2), 2);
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
    totalDifference = totalOrder - totalReceived;
  }

  return [mappedData, totalOrder, totalReceived, totalDifference];
};

const getMappedInvoiceItemsForCreditMemoInvoice = ({
  poData
}) => {
  let {
    charged_amount: chargedAmount,
    warehouse_received_cost_in_units: warehouseReceivedCost
  } = poData;
  const data = [{
    description: 'Charged Amount',
    amount: formatAmount(chargedAmount)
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

  if (!isNaN(Number(chargedAmount))) {
    chargedAmount = round(Number(chargedAmount), 2);
  } else {
    chargedAmount = 0.0;
  }
  result = chargedAmount - warehouseReceivedCost;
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

  const imageDat = "data:image/png;base64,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"
  pdfDoc.addImage(imageDat, 'PNG', 33, 67, 35, 25);

  pdfDoc.setFont('Times');
  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('1HR DELIVERIES INC', 75, 75);

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(['PO #:', 'OrderID:'], 400, 90);

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(['9-4PM(M-F)', '10 Milltown court Unit B', 'union NJ 07083', 'sales@1hrdelivery.com', '(973) 860-3860'], 75, 90);
  pdfDoc.text([poName], 450, 90);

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
    [mappedData, subTotalOrder, cardSubCharge] = getMappedInvoiceItemsForSales({
      pendingPos,
      isPdfSimple,
      isSubChargeSkipped
    });
  } else {
    [mappedData, subTotalOrder, subTotalReceived, totalDifference] = getMappedInvoiceItemsForInvoice({
      pendingPos,
      isPdfSimple
    });
  }

  const columns = [
    { title: 'Description', dataKey: 'title', colSpan: 2 },
    { title: 'Vendor SKU\nUPC', dataKey: 'vendorSku' },
    { title: 'Vendor', dataKey: 'vendorName' },
    { title: 'Cost/Unit', dataKey: 'cost' }
  ];

  if (isPdfSimple) {
    columns.push({
      title: 'Quantity', dataKey: 'warehouseReceivedQuantity'
    }, {
      title: 'Cost', dataKey: 'warehouseReceivedCost'
    });
  } else {
    columns.push(
      { title: 'Quantity', dataKey: 'orderQuantity' },
      { title: 'Cost', dataKey: 'orderCost' }
    );
  }

  const totalDataRows = pendingPos.length;

  if (isPdfSimple) {
    pdfDoc.setFontSize(10);
    pdfDoc.setFontStyle('bold');

    pdfDoc.setTextColor(0, 0, 0);
    pdfDoc.setFillColor(255, 255, 15);
    pdfDoc.rect(429, 230, 160, 19, 'F');
    pdfDoc.text('Received', 434, 242);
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

  if (mappedData.length > 0) {
    pdfDoc.autoTable(columns, mappedData, {
      headStyles: {
        fillColor: [69, 194, 233]
      },
      margin: { left: 25, right: 25 },
      columnStyles: {
        title: { cellWidth: isPdfSimple ? 140 : 170 },
        vendorSku: { cellWidth: isPdfSimple ? 95 : 100 },
        vendorName: { cellWidth: 95 },
        cost: { cellWidth: isPdfSimple ? 70 : 65 },
        orderQuantity: { cellWidth: isPdfSimple ? 50 : 55 },
        orderCost: { cellWidth: isPdfSimple ? 60 : 69 },
        warehouseReceivedQuantity: { cellWidth: 78 },
        warehouseReceivedCost: { cellWidth: 80 }
      },
      startY: 250,
      styles: {
        overflow: 'linebreak',
        fontSize: 10,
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
  }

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
  } else if (mappedData.length > 0) {
    const formattedBalanceDueForReceived = formatAmount(balanceDueForReceived);

    const aggregateValueList = [
      formattedBalanceDueForReceived
    ];

    const aggregateColumnList = [
      'Total Received Amount:'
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
