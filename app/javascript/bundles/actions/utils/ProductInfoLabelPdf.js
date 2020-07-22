import JsPDF from 'jspdf';

const generateMix2DLabelPdf = ({
  userName,
  pdfDoc,
  productName,
  fnsku,
  qty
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
  pdfDoc.text('Box Contents', centerX, y, 'center');

  y += 4;
  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(`Units: ${qty}`, centerX, y, 'center');

  y += 4;
  pdfDoc.text(userName, centerX, y, 'center');

  y += 8;
  const strArr = pdfDoc.splitTextToSize(productName, width - 2);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(strArr, x + 1, y);

  y += 11;
  pdfDoc.setFontSize(10);
  pdfDoc.text(`${fnsku}: ${qty}`, x + 1, y);

  pdfDoc.setFontSize(10);
  pdfDoc.text('Thank you for shipping with Sales.Support', centerX, height - 3, 'center' );

  return pdfDoc;
};

export default ({
  userName,
  qty,
  productName,
  fnsku
}) => {
  const width = 227;
  const height = 227;

  let pdfDoc = new JsPDF('p', 'mm', [height, width]);


  pdfDoc = generateMix2DLabelPdf({
    userName,
    pdfDoc,
    productName,
    fnsku,
    qty
  });

  pdfDoc.save(`${fnsku || 'PRODUCT_INFO_LABEL'}.pdf`);
};
