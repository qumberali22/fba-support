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

const generateFnskuLabels = ({
  fnsku,
  title,
  condition,
  packageQuantity,
  expiryDate
}) => {
  const pdfDoc = new JsPDF('landscape', 'pt', [162, 90]);

  const barcode = genrateFNSkuBarCode(fnsku);
  pdfDoc.setFontSize(8);
  pdfDoc.text(7, 12, 'Thank you for shopping with FBA.Support');
  pdfDoc.addImage(barcode, 'PNG', 18, 18, 126, 40);
  pdfDoc.setFontSize(7);
  pdfDoc.text(`${fnsku},Pack of ${packageQuantity},${condition},EXP. ${expiryDate}`, 7, 70);
  pdfDoc.setFontSize(6);
  pdfDoc.setFont('times', 'normal');
  const firstLineForTitle = title.substring(0, 56);
  const secondLineForTitle = title.substring(56, 112);
  pdfDoc.text(firstLineForTitle, 7, 79);
  if (secondLineForTitle) {
    pdfDoc.text(`${secondLineForTitle} ${(firstLineForTitle.length + secondLineForTitle.length < title.length) ? '...' : ''}`, 7, 85);
  }
  pdfDoc.save(`${fnsku}.pdf`);
};

export default generateFnskuLabels;
