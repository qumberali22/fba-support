import JsPDF from 'jspdf';

const generateMix2DLabelPdf = ({
  userName,
  pdfDoc,
  productName,
  fnsku,
  qty,
  row,
  pallet,
  dateCreated,
  skuStatus
}) => {
  let y = 0;
  const x = 1;

  const width = pdfDoc.internal.pageSize.getWidth();
  const height = pdfDoc.internal.pageSize.getHeight();
  const centerX = width / 2;

  pdfDoc.setFont('sans-serif');

  //////////////////////// LABEL TITLE //////////////////////
  y += 10; // top margin
  pdfDoc.setFontSize(16);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Gated Label', centerX, y, 'center');

  //////////////////////// UNITS ///////////////////////////
  y += 4;
  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(`Units: ${qty}`, centerX, y, 'center');

  //////////////////////// USER NAME /////////////////////////
  y += 4;
  pdfDoc.text(userName, centerX, y, 'center');

  //////////////////////// PRODUCT NAME //////////////////////
  y += 8;
  if (productName.length > 140) {
    productName = productName.slice(0, 140).trim() + '...';
  }

  const titleLines = pdfDoc.splitTextToSize(productName, width - 2);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(titleLines, x + 1, y);
  y += (pdfDoc.getTextDimensions(productName).h + 0.4) * titleLines.length;     // e.g  (TEXT HEIGHT + LINE HEIGHT) * NO. OF LINES

  //////////////////////// FNSKU ////////////////////////
  y += 2;
  pdfDoc.setFontSize(10);
  pdfDoc.text(`${fnsku}: ${qty}`, x + 1, y);

  //////////////////////// GATED STATUS /////////////////
  y += 5;
  if (skuStatus.length > 70) {
    skuStatus = skuStatus.slice(0, 140).trim() + '...';
  }

  const statusLines = pdfDoc.splitTextToSize(skuStatus, width - 2);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(statusLines, x + 1, y);
  y += (pdfDoc.getTextDimensions(skuStatus).h + 0.4) * statusLines.length;

  //////////////////////// LINE /////////////////////////
  pdfDoc.line(x, y, width - 1, y);

  //////////////////////// ROW /////////////////////////
  y += 8;
  pdfDoc.setFontSize(17);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(`Row: ${row}`, centerX, y, 'center');

  //////////////////////// PALLET /////////////////////////
  y += 8;
  pdfDoc.text(`Pallet: ${pallet}`, centerX, y, 'center');

  //////////////////////// LOCATION DATE //////////////////
  y += 8;
  pdfDoc.setFontStyle('normal');
  pdfDoc.setFontSize(15);
  pdfDoc.text(dateCreated, centerX, y, 'center');

  //////////////////////// BRAND TEXT /////////////////////
  pdfDoc.setFontSize(10);
  pdfDoc.text('Thank you for shipping with Sales.Support', centerX, height - 3, 'center' );

  return pdfDoc;
};

export default ({
  userName,
  qty,
  productName,
  fnsku,
  row,
  pallet,
  dateCreated,
  skuStatus
}) => {
  const width = 227;
  const height = 335;

  let pdfDoc = new JsPDF('p', 'mm', [height, width]);

  pdfDoc = generateMix2DLabelPdf({
    userName,
    pdfDoc,
    productName,
    fnsku,
    qty,
    row,
    pallet,
    dateCreated,
    skuStatus
  });

  pdfDoc.save(`${fnsku || 'PRODUCT_INFO_LABEL'}.pdf`);
};
