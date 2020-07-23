import JsPDF from 'jspdf';

const generateMix2DLabelPdf = ({
  userName,
  pdfDoc,
  productName,
  fnsku,
  qty,
  row,
  pallet,
  dateCreated
}) => {
  let y = 0;
  const x = 1;

  const width = pdfDoc.internal.pageSize.getWidth();
  const height = pdfDoc.internal.pageSize.getHeight();
  const centerX = width / 2;

  pdfDoc.setFont('sans-serif');

  y += 10; // top margin
  pdfDoc.setFontSize(16);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Storage Label', centerX, y, 'center');

  y += 4;
  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(`Units: ${qty}`, centerX, y, 'center');

  y += 4;
  pdfDoc.text(userName, centerX, y, 'center');

  y += 8;
  if (productName.length > 140) {
    productName = productName.slice(0, 140).trim() + '...';
  }

  const titleLines = pdfDoc.splitTextToSize(productName, width - 2);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(titleLines, x + 1, y);

  const titleHeight = (pdfDoc.getTextDimensions(productName).h + 0.5) * titleLines.length;     // e.g  (TEXT HEIGHT + LINE HEIGHT) * NO. OF LINES

  y += titleHeight + 2;
  pdfDoc.setFontSize(10);
  pdfDoc.text(`${fnsku}: ${qty}`, x + 1, y);

  y += 4
  pdfDoc.line(x, y, width - 1, y);

  y += 8;
  pdfDoc.setFontSize(17);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(`Row: ${row}`, centerX, y, 'center');

  y += 8;
  pdfDoc.text(`Pallet: ${pallet}`, centerX, y, 'center');

  y += 8;
  pdfDoc.setFontStyle('normal');
  pdfDoc.setFontSize(15);
  pdfDoc.text(dateCreated, centerX, y, 'center');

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
  dateCreated
}) => {
  const width = 227;
  const height = 227;

  let pdfDoc = new JsPDF('p', 'mm', [height, width]);

  pdfDoc = generateMix2DLabelPdf({
    userName,
    pdfDoc,
    productName,
    fnsku,
    qty,
    row,
    pallet,
    dateCreated
  });

  pdfDoc.save(`${fnsku || 'PRODUCT_INFO_LABEL'}.pdf`);
};
