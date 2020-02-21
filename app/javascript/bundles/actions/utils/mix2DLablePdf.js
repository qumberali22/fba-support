import JsPDF from 'jspdf';
import { mix2DBarcode } from './barcode';

const generateMix2DLabelPdf = ({
  shipmentId,
  items = [],
  userName,
  pdfDoc
}) => {
  const t0 = performance.now();
  const barcode = mix2DBarcode({ shipmentId, items });
  const t1 = performance.now();

  console.log("Generating PDF417 in " + (t1 - t0) + " milliseconds.");
  let totalQuantity = 0;
  items.forEach(({ qty }) => { totalQuantity += qty; });

  let y = 0;
  const x = 1;
  const centerX = 40;

  pdfDoc.setFont('sans-serif');

  y += 10; // top margin
  pdfDoc.setFontSize(16);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text('Box Contents', centerX, y, 'center');

  y += 4;
  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(`Units: ${totalQuantity}`, centerX, y, 'center');

  y += 4;
  pdfDoc.text(userName, centerX, y, 'center');

  y += 4;
  pdfDoc.addImage(barcode, 'PNG', x, y, 78, 17);

  y += 21;
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(shipmentId, centerX, y, 'center');

  y += 5;
  pdfDoc.setFontStyle('normal');

  const list = [];
  items.forEach(({ fnsku, qty }) => list.push(`${fnsku}: ${qty}`));

  let count = list.length;

  if (count > 7) {
    const leftList = list.splice(0, 7);
    pdfDoc.text(leftList, x + 1, y);

    count = list.length;
    if (count > 7) {
      const rightList = list.splice(0, 6);
      rightList.push(`${count - 6} more items`);
      pdfDoc.text(rightList, centerX, y);
    } else {
      pdfDoc.text(list, centerX, y);
    }
  } else {
    pdfDoc.text(list, x + 1, y);
  }

  y += 30;
  pdfDoc.text('Thank you for shipping with Sales.Support', centerX, y, 'center');

  return pdfDoc;
};

export default ({
  shipmentId,
  items,
  userName,
  numberOfBox = 1
}) => {
  const width = 227;
  const height = 227;

  let pdfDoc = new JsPDF('p', 'mm', [height, width]);

  // eslint-disable-next-line no-plusplus
  for (let page = 1; page <= numberOfBox; page++) {
    pdfDoc = generateMix2DLabelPdf({
      shipmentId,
      items,
      userName,
      pdfDoc
    });

    if (page < numberOfBox) {
      pdfDoc.addPage([height, width], 'p');
    }
  }

  pdfDoc.save(`${shipmentId || 'CONTENT_LABEL'}.pdf`);
};
