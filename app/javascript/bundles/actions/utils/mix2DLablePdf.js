import JsPDF from 'jspdf';
import { findIndex } from 'lodash';

import { mix2DBarcode } from './barcode';

const generateMix2DLabelPdf = ({
  shipmentId,
  userName,
  pdfDoc,
  barcode,
  list,
  totalQuantity
}) => {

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
  const barcode = mix2DBarcode({ shipmentId, items });

  let totalQuantity = 0;
  const list = [];

  items.forEach(({ qty, fnsku }) => {
    totalQuantity += qty;
    const index = findIndex(list, (value) => value.includes(fnsku));

    if (index !== -1) {
      const listItems = list[index].split(': ');
      const itemQty = Number(listItems.pop());
      list[index] = `${fnsku}: ${qty + itemQty}`;
    } else {
      list.push(`${fnsku}: ${qty}`);
    }
  });

  // eslint-disable-next-line no-plusplus
  for (let page = 1; page <= numberOfBox; page++) {
    pdfDoc = generateMix2DLabelPdf({
      shipmentId,
      userName,
      pdfDoc,
      barcode,
      totalQuantity,
      list
    });

    if (page < numberOfBox) {
      pdfDoc.addPage([height, width], 'p');
    }
  }

  pdfDoc.save(`${shipmentId || 'CONTENT_LABEL'}.pdf`);
};
