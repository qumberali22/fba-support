import JsPDF from 'jspdf';
import { findIndex } from 'lodash';

import { mix2DBarcode } from './barcode';

const generateMix2DLabelPdf = ({
  shipmentId,
  userName,
  pdfDoc,
  barcode,
  list,
  totalQuantity,
  shipmentName,
  title,
  is2D
}) => {
  let y = 0;
  const x = 1;
  
  const width = pdfDoc.internal.pageSize.getWidth();
  const centerX = width / 2;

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
  pdfDoc.addImage(barcode, 'PNG', x, y, width - 2, 17);

  y += 21;
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(shipmentId, centerX, y, 'center');

  y += 4;
  pdfDoc.setFontSize(9);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(shipmentName, centerX, y, 'center');

  if (is2D) {
    return handleFnsku2D({ title, pdfDoc, list, x, y, width, centerX });
  }

  y += 5;
  pdfDoc.setFontSize(10);
  let count = list.length;

  if (count > 6) {
    const leftList = list.splice(0, 6);
    pdfDoc.text(leftList, x + 1, y);

    count = list.length;
    if (count > 6) {
      const rightList = list.splice(0, 5);
      rightList.push(`${count - 5} more items`);
      pdfDoc.text(rightList, centerX, y);
    } else {
      pdfDoc.text(list, centerX, y);
    }
  } else {
    pdfDoc.text(list, x + 1, y);
  }

  y += 26;
  pdfDoc.text('Thank you for shipping with Sales.Support', centerX, y, 'center');

  return pdfDoc;
};

const handleFnsku2D = ({ title, list, pdfDoc, x, y, width, centerX }) => {
  y += 8;
  const strArr = pdfDoc.splitTextToSize(title, width - 2);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(strArr, x + 1, y);

  y += 10;
  pdfDoc.setFontSize(10);
  pdfDoc.text(list, x + 1, y);

  y += 13;
  pdfDoc.text('Thank you for shipping with Sales.Support', centerX, y, 'center');

  return pdfDoc;
}

export default ({
  shipmentId,
  items,
  userName,
  numberOfBox = 1,
  shipmentName,
  title,
  is2D = false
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
      list,
      shipmentName,
      title,
      is2D
    });

    if (page < numberOfBox) {
      pdfDoc.addPage([height, width], 'p');
    }
  }

  pdfDoc.save(`${shipmentId || 'CONTENT_LABEL'}.pdf`);
};
