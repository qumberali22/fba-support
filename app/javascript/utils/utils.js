import JsPDF from 'jspdf';
import JsBarcode from 'jsbarcode';

const genrateFNSkuBarCode = (sku) => {
  const canvas = document.createElement('canvas');
  JsBarcode(canvas, sku, {
    format: 'CODE128A',
    text: sku,
    font: 'sans-serif',
    fontSize: 40,
    textAlign: 'center',
    width: 4,
    margin: 1,
    displayValue: false
  });
  return canvas.toDataURL('image/png');
};

const formatpdf = (pdfDoc, barcode, fnsku, packageQuantity, condition, expiryDate, title) => {
  pdfDoc.setFontSize(8);
  pdfDoc.text(7, 12, 'Thank you for shopping with FBA.Support');
  pdfDoc.addImage(barcode, 'PNG', 18, 18, 126, 40);
  pdfDoc.setFontSize(7);
  pdfDoc.text(`${fnsku},Pack of ${packageQuantity},${condition},EXP. ${expiryDate}`, 7, 70);
  pdfDoc.setFontSize(6);
  pdfDoc.setFont('times', 'normal');
  const firstLineForTitles = title.substring(0, 53);
  const secondLineForTitles = title.substring(53, 103);
  pdfDoc.text(firstLineForTitles, 7, 79);
  if (secondLineForTitles) {
    pdfDoc.text(`${secondLineForTitles} ${(firstLineForTitles.length + secondLineForTitles.length < title.length) ? '...' : ''}`, 7, 85);
  }
};

const generateFnskuLabels = ({
  fnsku,
  title,
  condition,
  packageQuantity,
  expiryDate,
  numberOfLabels
}) => {
  const pdfDoc = new JsPDF('landscape', 'pt', [162, 90]);
  const barcode = genrateFNSkuBarCode(fnsku);
  formatpdf(pdfDoc, barcode, fnsku, packageQuantity, condition, expiryDate, title);
  for (let index = 0; index < numberOfLabels - 1; index += 1) {
    pdfDoc.addPage([162, 90], 'landscape');
    formatpdf(pdfDoc, barcode, fnsku, packageQuantity, condition, expiryDate, title);
  }
  pdfDoc.save(`${fnsku}.pdf`);
};

export default generateFnskuLabels;
