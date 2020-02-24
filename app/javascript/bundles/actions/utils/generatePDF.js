import JsPDF from 'jspdf';
import moment from 'moment';
import 'jspdf-autotable';
// eslint-disable-next-line import/no-extraneous-dependencies
import { upperFirst, isEmpty, round } from 'lodash';

const formatValue = (value) => {
  value = (value || 0);
  value = round(value, 2).toFixed(2);
  return value;
};

const PREP_FEE_LIST = {
  polybagging: 0.46,
  taping: 0.24,
  bundle: 0.46,
  bubblewrapping: 0.80,
  labeling: 0.22
};

const getMappedInvoiceItems = ({ invoiceItems, chargeList }) => {
  let prepTotal = 0;
  let subTotal = 0;
  const mappedData = invoiceItems.map((invoiceItem) => {
    const {
      title,
      single,
      quantity_in_case: quantityInCase,
      cost: costPrice,
      pack_quantity: packQuantity,
    } = invoiceItem;

    let { upc, vendor_sku: vendorSku } = invoiceItem;

    let packString = '';

    let prepInstructions = [];
    if (!isEmpty(invoiceItem.prep_instructions)) {
      prepInstructions = invoiceItem.prep_instructions.split(',');
    }

    prepInstructions.forEach((key) => {
      key = key.replace(/\s+/g, '').toLowerCase();

      if (quantityInCase >= 2 && key === 'polybagging') {
      } else {
        const value = ((packQuantity || 0) * (PREP_FEE_LIST[key] || 0));
        prepTotal += value;

        packString += `${upperFirst(key)}: ${formatValue(value)}\n`;
      }
    });

    if (quantityInCase >= 2) {
      const packFee = ((packQuantity || 0) * 0.46);
      packString += `Pack: ${formatValue(packFee)}`;

      prepTotal += packFee;
    }

    upc = upc || '--';
    vendorSku = vendorSku || '--';

    if (invoiceItem.include_cost === false) {
      return {
        title,
        vendorSku: `${vendorSku}\n${upc}`,
        single: (single || 0),
        packQuantity: (packQuantity || 0),
        quantityInCase: (quantityInCase || 1),
        packString
      };
    }

    const totalPrice = ((costPrice || 0) * (single || 0));
    subTotal += totalPrice;

    return {
      title,
      vendorSku: `${vendorSku}\n${upc}`,
      single: (single || 0),
      packQuantity: (packQuantity || 0),
      quantityInCase: (quantityInCase || 1),
      packString,
      costPrice: formatValue(costPrice),
      totalPrice: formatValue(totalPrice)
    };
  });

  chargeList.forEach((charge) => {
    const { charge_type, units, unit_price } = charge;
    const total = (units || 0) * (unit_price || 0);

    if (units > 0) {
      mappedData.push({
        title: charge_type,
        quantity: units,
        costPrice: formatValue(unit_price),
        totalPrice: formatValue(total)
      });

      prepTotal += total;
    }
  })

  return [mappedData, subTotal, prepTotal];
};

const generatePDF = ({
  invoice,
  invoiceItems,
  chargeList
}) => {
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
  pdfDoc.text('INVOICE', 450, 75);

  const createdAt = moment(invoice.created_at).format('MMMM DD, YYYY');
  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(['7001 Anpesil Dr suite C5', 'North Bergen, NJ 07047, United States', '(347) 586-0271'], 75, 90);
  pdfDoc.text([createdAt, invoice.name], 450, 90);

  pdfDoc.line(25, 175, 280, 175);
  pdfDoc.line(290, 175, 585, 175);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BILL TO', 25, 170);
  pdfDoc.text('SHIP TO', 290, 170);

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(invoice.bill_to, 25, 185);

  pdfDoc.text(invoice.shipment_id, 290, 185);
  pdfDoc.text(['Amazon', `Amazon ${invoice.fulfillment_center_id}`], 290, 195);

  let [mappedData, subTotal, prepTotal] = getMappedInvoiceItems({
    invoice,
    invoiceItems,
    chargeList
  });

  const columns = [
    { title: 'Description', dataKey: 'title' },
    { title: 'Vendor SKU\nUPC', dataKey: 'vendorSku' },
    { title: 'Pack Fees', dataKey: 'packString' },
    { title: 'Single', dataKey: 'single' },
    { title: 'PC', dataKey: 'quantityInCase' },
    { title: 'Shipped', dataKey: 'packQuantity' },
    { title: 'Price', dataKey: 'costPrice' },
    { title: 'Total', dataKey: 'totalPrice' }
  ];

  const totalDataRows = invoiceItems.length;

  let tableHeight;
  pdfDoc.autoTable(columns, mappedData, {
    headStyles: { fillColor: [69, 194, 233] },
    margin: { left: 25, right: 25 },
    columnStyles: {
      title: { cellWidth: 125 },
      vendorSku: { cellWidth: 95 },
      single: { cellWidth: 40 },
      packQuantity: { cellWidth: 50 },
      quantityInCase: { cellWidth: 30 },
      costPrice: { cellWidth: 50 },
      totalPrice: { cellWidth: 60 },
      packString: { cellWidth: 110 }
    },
    startY: 230,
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

  tableHeight += 20;
  pdfDoc.setFontSize(12);

  const aggregateColumnList = [
    'SUBTOTAL', 'DISCOUNT', 'SUBTOTAL LESS DISCOUNT', 'PREP TOTAL', 'TAX RATE', 'TOTAL TAX', 'SHIPPING/HANDLING', 'TOTAL', 'CREDIT CARD SURCHARGE (3.5%)'
  ];
  

  let subTotalLessDiscount = (subTotal - (invoice.discount || 0));
  let totalTax = ((invoice.tax_rate || 0) * prepTotal * 0.01);
  let totalAmount = (subTotalLessDiscount + prepTotal + totalTax
    + (invoice.shipping_handling_fee || 0));

  let creditCardSurcharge = (totalAmount * 3.5 * 0.01);
  const balanceDue = totalAmount + creditCardSurcharge;

  subTotal = formatValue(subTotal);
  const discount = formatValue(invoice.discount);
  subTotalLessDiscount = formatValue(subTotalLessDiscount);
  const taxRate = `${(invoice.tax_rate || 0).toFixed(2)}%`;
  totalTax = formatValue(totalTax);
  const shippingHandlingFee = formatValue(invoice.shipping_handling_fee);
  prepTotal = formatValue(prepTotal);
  creditCardSurcharge = formatValue(creditCardSurcharge);
  totalAmount = formatValue(totalAmount);

  const aggregateValueList = [
    subTotal,
    discount,
    subTotalLessDiscount,
    prepTotal,
    taxRate,
    totalTax,
    shippingHandlingFee,
    totalAmount,
    creditCardSurcharge
  ];

  pdfDoc.setFontSize(13);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Remarks / Payment Instructions: Credit Card', 25, tableHeight);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('normal');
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

  pdfDoc.line(400, tableHeight, maxY, tableHeight);

  pdfDoc.setFontSize(15);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BALANCE DUE', 500, tableHeight + 20, 'right');
  pdfDoc.text(formatValue(balanceDue), 525, tableHeight + 20);

  pdfDoc.line(400, (tableHeight + 30), maxY, (tableHeight + 30));

  return pdfDoc;
};

const generateRemovalInvoicePDF = ({
  invoiceName,
  userName,
  createdAt,
  removalBoxInvoices
}) => {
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
  pdfDoc.text('INVOICE', 370, 75);

  const invoiceCreatedAt = moment(createdAt).format('MMMM DD, YYYY');
  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(['7001 Anpesil Dr suite C5', 'North Bergen, NJ 07047, United States', '(347) 586-0271'], 75, 90);
  pdfDoc.text([invoiceCreatedAt, invoiceName], 370, 90);

  pdfDoc.line(25, 175, 590, 175);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BILL TO', 25, 170);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(userName, 25, 185);

  const columns = [
    { title: 'TrackingID', dataKey: 'tracking_number' },
    { title: 'No of Items', dataKey: 'no_of_items' },
    { title: 'Units', dataKey: 'units' },
    { title: 'Box Amount', dataKey: 'box_amount' },
    { title: 'Units Amount', dataKey: 'units_amount' }
  ];

  const arr = removalBoxInvoices.map(({
    tracking_number,
    no_of_items,
    units,
    box_amount,
    units_amount
  }) => ({
    tracking_number,
    no_of_items,
    units,
    box_amount: formatValue(box_amount),
    units_amount: formatValue(units_amount)
  }));

  let totalUnitsAmount = 0;
  let totalBoxAmount = 0;
  removalBoxInvoices.map(({
    units_amount,
    box_amount
  }) => {
    totalUnitsAmount += (units_amount || 0);
    totalBoxAmount += (box_amount || 0);
  });
  const totalDataRows = removalBoxInvoices.length;

  let tableHeight;
  pdfDoc.autoTable(columns, arr, {
    headStyles: { fillColor: [69, 194, 233] },
    margin: { left: 25, right: 25 },
    columnStyles: {
      tracking_number: { cellWidth: 200 },
      no_of_items: { cellWidth: 100 },
      units: { cellWidth: 80 },
      box_amount: { cellWidth: 100 },
      units_amount: { cellWidth: 80 }
    },
    startY: 230,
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

  tableHeight += 20;
  pdfDoc.setFontSize(12);

  const aggregateColumnList = [
    'TOTAL BOX AMOUNT', 'TOTAL UNITS AMOUNT', 'TOTAL', 'CREDIT CARD SURCHARGE (3.5%)'
  ];

  let totalAmount = (totalBoxAmount + totalUnitsAmount);
  let creditCardSurcharge = (totalAmount * 3.5 * 0.01);
  const balanceDue = totalAmount + creditCardSurcharge;

  totalBoxAmount = formatValue(totalBoxAmount);
  totalUnitsAmount = formatValue(totalUnitsAmount);
  totalAmount = formatValue(totalAmount);
  creditCardSurcharge = formatValue(creditCardSurcharge);

  const aggregateValueList = [
    totalBoxAmount,
    totalUnitsAmount,
    totalAmount,
    creditCardSurcharge
  ];

  pdfDoc.setFontSize(13);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Remarks / Payment Instructions: Credit Card', 25, tableHeight);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('normal');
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

  pdfDoc.line(400, tableHeight, maxY, tableHeight);

  pdfDoc.setFontSize(15);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BALANCE DUE', 500, tableHeight + 20, 'right');
  pdfDoc.text(formatValue(balanceDue), 525, tableHeight + 20);

  pdfDoc.line(400, (tableHeight + 30), maxY, (tableHeight + 30));

  return pdfDoc;
};

const generatePurchaseOrderPDF = ({
  orderInformation,
  orderLineItems
}) => {
  const {
    name,
    vendor,
    date,
    shipFrom,
    shipTo,
    account 
  } = orderInformation;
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
  pdfDoc.text('Company name here', 75, 75);
  pdfDoc.text('PURCHASE ORDER', 450, 75);

  const createdAt = date;
  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(['Vendor: '], 75, 90);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text([vendor], 113, 90);
  pdfDoc.text([createdAt, name], 450, 90);

  pdfDoc.line(25, 175, 280, 175);
  pdfDoc.line(290, 175, 585, 175);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('SHIP FROM', 25, 170);
  pdfDoc.text('SHIP TO', 290, 170);

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(shipFrom, 25, 185);

  pdfDoc.text(shipTo, 290, 185);

  const columns = [
    { title: 'Total Unit Buy', dataKey: 'totalUnitBuy' },
    { title: 'Item NO.', dataKey: 'itemNo' },
    { title: 'Product Name', dataKey: 'productName' },
    { title: 'Unit Cost', dataKey: 'unitsCost' },
    { title: 'Subtotal', dataKey: 'subTotal' },
    { title: 'Case UPC', dataKey: 'caseUpc' },
    { title: 'Total Case Buy', dataKey: 'totalCaseBuy' },
    { title: 'Item UPC', dataKey: 'itemUpc' }
  ];

  let totalAmount = ((locations && locations.length) || 0) * 35;
  let creditCardSurcharge = (totalAmount * 3.5 * 0.01);
  const balanceDue = totalAmount + creditCardSurcharge;

  totalAmount = formatValue(totalAmount);
  creditCardSurcharge = formatValue(creditCardSurcharge);

  const mappedPoList = orderLineItems.map(({ vendoritem, order_quantity, id }) => {
    const {
      vendortitle,
      cost,
      upc,
      seller_sku_id
    } = vendoritem || {};
    return {
      totalUnitBuy: order_quantity,
      itemNo: id,
      productName: vendortitle,
      unitsCost: formatValue(Number(cost)),
      subTotal: formatValue((order_quantity * Number(cost))),
      caseUpc: '',
      totalCaseBuy: order_quantity,
      itemUpc: upc
    };
  });

  const totalDataRows = orderLineItems.length;

  let tableHeight;
  pdfDoc.autoTable(columns, mappedPoList, {
    headStyles: { fillColor: [69, 194, 233] },
    margin: { left: 25, right: 25 },
    columnStyles: {
      totalUnitBuy: { cellWidth: 60 },
      itemNo: { cellWidth: 50 },
      productName: { cellWidth: 110 },
      unitsCost: { cellWidth: 50 },
      subTotal: { cellWidth: 55 },
      caseUpc: { cellWidth: 70 },
      totalCaseBuy: { cellWidth: 60 },
      itemUpc: { cellWidth: 100 }
    },
    startY: 230,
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

  tableHeight += 20;
  pdfDoc.setFontSize(12);

  const aggregateColumnList = [
    'TOTAL COST', 'CREDIT CARD SURCHARGE (3.5%)'
  ];

  let subTotalValue = 0;
  let grandTotal = 0;
  orderLineItems.forEach(({ vendoritem, order_quantity }) => {
    const { cost } = vendoritem;
    const subTotal = (Number(cost) * order_quantity);
    subTotalValue += subTotal;
  });
  grandTotal = subTotalValue;

  const aggregateValueList = [
    totalAmount,
    creditCardSurcharge
  ];

  pdfDoc.setFontSize(13);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Remarks / Payment Instructions: Credit Card', 25, tableHeight);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('normal');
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

  pdfDoc.line(400, tableHeight, maxY, tableHeight);

  pdfDoc.setFontSize(15);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BALANCE DUE', 500, tableHeight + 20, 'right');
  pdfDoc.text(formatValue(balanceDue), 525, tableHeight + 20);

  pdfDoc.line(400, (tableHeight + 30), maxY, (tableHeight + 30));

  return pdfDoc;
};

export const downloadCustomerInvoice = ({ invoice, invoiceItems, chargeList }) => {
  const pdfDoc = generatePDF({ invoice, invoiceItems, chargeList });
  pdfDoc.save(`${invoice.name || 'INVOICE'}.pdf`);
};

export const downloadPurchaseOrderPDF = ({ orderInformation, orderLineItems }) => {
  const pdfDoc = generatePurchaseOrderPDF({ orderInformation, orderLineItems });
  pdfDoc.save(`${orderInformation.name || 'PURCHASE ORDER'}.pdf`);
};

export const downloadRemovalInvoice = ({
  invoiceName,
  userName,
  createdAt,
  removalBoxInvoices
}) => {
  const pdfDoc = generateRemovalInvoicePDF({
    invoiceName,
    userName,
    createdAt,
    removalBoxInvoices
  });
  pdfDoc.save(`${invoiceName || 'INVOICE'}.pdf`);
};

export const downloadStorageInvoice = ({
  locations,
  userName,
  createdAt,
  invoiceName
}) => {
  const pdfDoc = generateStorageInvoicePDF({
    locations,
    userName,
    createdAt,
    invoiceName
  });
  pdfDoc.save(`${invoiceName || 'INVOICE'}.pdf`);
};

export const calculateTotalAmount = ({ invoice, invoiceItems, chargeList }) => {
  const [mappedData, subTotal, prepTotal] = getMappedInvoiceItems({
    invoice,
    invoiceItems,
    chargeList
  });

  const subTotalLessDiscount = (subTotal - (invoice.discount || 0));
  const totalTax = ((invoice.tax_rate || 0) * prepTotal * 0.01);
  const totalAmount = (subTotalLessDiscount + prepTotal + totalTax
    + (invoice.shipping_handling_fee || 0));

  const creditCardSurcharge = (totalAmount * 3.5 * 0.01);
  const balanceDue = totalAmount + creditCardSurcharge;

  return formatValue(balanceDue);
};

export const getCustomerInvoicePDF = ({ invoice, invoiceItems, chargeList }) => {
  const pdfDoc = generatePDF({ invoice, invoiceItems, chargeList });
  const previewPDF = pdfDoc.output('datauristring');
  return [pdfDoc, previewPDF];
};

export const getRemovalInvoicePDF = ({
  invoiceName,
  userName,
  createdAt,
  removalBoxInvoices
}) => {
  const pdfDoc = generateRemovalInvoicePDF({
    invoiceName,
    userName,
    createdAt,
    removalBoxInvoices
  });
  const previewPDF = pdfDoc.output('datauristring');
  return [pdfDoc, previewPDF];
};

const generateStorageInvoicePDF = ({
  locations,
  userName,
  createdAt,
  invoiceName
}) => {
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
  pdfDoc.text('INVOICE', 370, 75);

  const invoiceCreatedAt = moment(createdAt).format('MMMM DD, YYYY');
  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(['7001 Anpesil Dr suite C5', 'North Bergen, NJ 07047, United States', '(347) 586-0271'], 75, 90);
  pdfDoc.text(invoiceCreatedAt, 370, 90);
  pdfDoc.text(invoiceName || 'INVOICE', 370, 103);

  pdfDoc.line(25, 175, 590, 175);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BILL TO', 25, 170);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(userName, 25, 185);

  const columns = [
    { title: 'Locations', dataKey: 'location' },
    { title: 'Cost Per Location', dataKey: 'costPerLocation' }
  ];

  let totalAmount = ((locations && locations.length) || 0) * 35;
  let creditCardSurcharge = (totalAmount * 3.5 * 0.01);
  const balanceDue = totalAmount + creditCardSurcharge;

  totalAmount = formatValue(totalAmount);
  creditCardSurcharge = formatValue(creditCardSurcharge);

  const totalDataRows = (locations && locations.length) || 0;
  const locationsList = locations && locations.map(({ pallet, row }) => ({
    location: `${row}${pallet}`,
    costPerLocation: formatValue(35)
  }));

  let tableHeight;
  pdfDoc.autoTable(columns, locationsList, {
    headStyles: { fillColor: [69, 194, 233] },
    margin: { left: 25, right: 25 },
    columnStyles: {
      tracking_number: { cellWidth: 200 },
      no_of_items: { cellWidth: 100 },
      units: { cellWidth: 80 },
      box_amount: { cellWidth: 100 },
      units_amount: { cellWidth: 80 }
    },
    startY: 230,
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

  tableHeight += 20;
  pdfDoc.setFontSize(12);

  const aggregateColumnList = [
    'TOTAL COST', 'CREDIT CARD SURCHARGE (3.5%)'
  ];
  const aggregateValueList = [
    totalAmount,
    creditCardSurcharge
  ];

  pdfDoc.setFontSize(13);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Remarks / Payment Instructions: Credit Card', 25, tableHeight);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('normal');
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

  pdfDoc.line(400, tableHeight, maxY, tableHeight);

  pdfDoc.setFontSize(15);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BALANCE DUE', 500, tableHeight + 20, 'right');
  pdfDoc.text(formatValue(balanceDue), 525, tableHeight + 20);

  pdfDoc.line(400, (tableHeight + 30), maxY, (tableHeight + 30));

  return pdfDoc;
};

export const getStorageInvoicePDF = ({
  invoiceName,
  userName,
  createdAt,
  locations
}) => {
  const pdfDoc = generateStorageInvoicePDF({
    invoiceName,
    userName,
    createdAt,
    locations
  });
  const previewPDF = pdfDoc.output('datauristring');
  return [pdfDoc, previewPDF];
};

const generateSubscriptionInvoicePDF = ({
  invoiceName,
  userName,
  createdAt,
  description,
  amountPaid,
  amountDue,
  invoiceFrom,
  invoiceTo
}) => {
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
  pdfDoc.text('SUBSCRIPTION INVOICE', 370, 75);

  const invoiceCreatedAt = moment(createdAt).format('MMMM DD, YYYY');
  const from = `From:  ${moment(invoiceFrom).format('MMMM DD, YYYY')}`;
  const to = `To:       ${moment(invoiceTo).format('MMMM DD, YYYY')}`;

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(['7001 Anpesil Dr suite C5', 'North Bergen, NJ 07047, United States', '(347) 586-0271'], 75, 90);
  pdfDoc.text([invoiceCreatedAt, from, to], 370, 90);

  pdfDoc.line(25, 175, 590, 175);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('BILL TO', 25, 170);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(userName, 25, 185);

  const columns = [
    { title: 'Description', dataKey: 'description' },
    { title: 'Amount', dataKey: 'amountPaid' }
  ];

  const arr = [{
    description,
    amountPaid: `$${amountPaid}`
  }];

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
      amountPaid: { cellWidth: 60, halign: 'left' }
    },
    startY: 230,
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

  tableHeight += 30;
  pdfDoc.setFontSize(12);

  const aggregateColumnList = [
    'Total Due', 'Total Paid'
  ];
  const aggregateValueList = [
    amountDue, amountPaid
  ];

  pdfDoc.setFontSize(13);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Remarks / Payment Instructions: Credit Card', 25, tableHeight);

  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('normal');
  let i = 0;
  while (i < aggregateColumnList.length) {
    const key = aggregateColumnList[i];
    const value = aggregateValueList[i];
    pdfDoc.text(key, 510, tableHeight, 'right');
    pdfDoc.text(`$${value}`, 535, tableHeight);

    tableHeight += 15;

    if (tableHeight >= maxY) {
      pdfDoc.addPage();
      tableHeight = 25;
    }

    i += 1;
  }

  pdfDoc.line(400, tableHeight, maxY, tableHeight);

  pdfDoc.setFontSize(15);

  return pdfDoc;
};

export const downloadSubscriptionInvoicePDF = ({
  invoiceName,
  userName,
  createdAt,
  description,
  amountPaid,
  amountDue,
  invoiceFrom,
  invoiceTo
}) => {
  const pdfDoc = generateSubscriptionInvoicePDF({
    invoiceName,
    userName,
    createdAt,
    description,
    amountPaid,
    amountDue,
    invoiceFrom,
    invoiceTo
  });
  pdfDoc.save(`${invoiceName || 'INVOICE'}.pdf`);
};
