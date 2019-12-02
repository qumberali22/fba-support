import JsPDF from 'jspdf';
import JsBarcode from 'jsbarcode';

const genrateFNSkuBarCode = (fnsku) => {
  const canvas = document.createElement('canvas');
  JsBarcode(canvas, fnsku, {
    format: 'CODE128A',
    text: fnsku,
    font: 'sans-serif',
    fontSize: 40,
    textAlign: 'center',
    width: 4,
    margin: 1
  });
  return canvas.toDataURL('image/png');
};

const generateFnskuLabels = (fnsku) => {
  const pdfDoc = new JsPDF('p', 'pt', [432, 288]);

  const barcode = genrateFNSkuBarCode(fnsku);
  pdfDoc.addImage(barcode, 'PNG', 22, 85, 245, 150, null, 'FAST');
  pdfDoc.save(`${fnsku}.pdf`);
};

export default generateFnskuLabels;
