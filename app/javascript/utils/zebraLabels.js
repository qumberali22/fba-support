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

const formatpdf = (pdfDoc, barcode, fnsku, packageQuantity, condition, expiryDate, title, companyName) => {
  pdfDoc.setFontSize(8);
  pdfDoc.addImage(barcode, 'PNG', 18, 18, 126, 40);
  pdfDoc.setFontSize(7);
  pdfDoc.text(`${fnsku},Pack of ${packageQuantity},${condition},EXP. ${expiryDate}`, 7, 70);
  pdfDoc.setFontSize(6);
  const firstLineForTitles = title.substring(0, 53);
  const secondLineForTitles = title.substring(53, 103);
  pdfDoc.text(firstLineForTitles, 7, 79);
  if (secondLineForTitles) {
    pdfDoc.text(`${secondLineForTitles} ${(firstLineForTitles.length + secondLineForTitles.length < title.length) ? '...' : ''}`, 7, 85);
  }
};

const instructionLabel = (pdfDoc, username, prapInstructions, packageQuantity, title, totalNumberOfLabels) => {
  let y = 0;
  const centerX = 81;
  const x = 8;


  let titleLines = pdfDoc.splitTextToSize(title, 250);

  titleLines = titleLines.slice(0, 2);

  pdfDoc.setFont('sans-serif');

  y += 15;
  pdfDoc.setFontSize(12);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(username, centerX, y, 'center');

  const instructions = pdfDoc.splitTextToSize(`Prep. Instructions: ${prapInstructions ? prapInstructions.toString() : 'N/A'}`, 150);
  y += 10;
  pdfDoc.setFontSize(8);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(instructions, x, y);
  y += 5;

  const product = pdfDoc.splitTextToSize(`Pack of ${packageQuantity}, ${titleLines}`, 150);
  y += 15;
  pdfDoc.setFontSize(7);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(product, x, y);
  y += 20;
  pdfDoc.setFontSize(8);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(`Total Bundles: ${totalNumberOfLabels}`, x, y)

  pdfDoc.setFontSize(7);
  pdfDoc.setFontStyle('normal');


  return pdfDoc;
};

const zebraLabels = ({
  fnsku,
  title,
  condition,
  packageQuantity,
  expiryDate,
  numberOfLabels,
  username,
  companyName,
  prepInstruction = []
}) => {
  let totalNumberOfLabels = Math.ceil(numberOfLabels);
  let pdfDoc = new JsPDF('landscape', 'pt', [162, 90]);
  pdfDoc = instructionLabel(pdfDoc, username, prepInstruction, packageQuantity, title, totalNumberOfLabels);

  const barcode = genrateFNSkuBarCode(fnsku);
  pdfDoc.setFont('times', 'normal');
  for (let index = 0; index < numberOfLabels; index += 1) {
    pdfDoc.addPage([162, 90], 'landscape');
    formatpdf(pdfDoc, barcode, fnsku, packageQuantity, condition, expiryDate, title, companyName);
  }
  pdfDoc.save(`${fnsku}.pdf`);
};

export default zebraLabels;