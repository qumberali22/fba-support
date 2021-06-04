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
  is2D,
  locations,
  dateCreated,
  printLocation
}) => {
  let y = 0;
  const x = 1;

  const width = pdfDoc.internal.pageSize.getWidth();
  const height = pdfDoc.internal.pageSize.getHeight();
  const centerX = width / 2;
  const centerX2 = width / 4;

  const UpperText = [`Box Contents          Units: ${totalQuantity}, ${userName}`];
  const Shipments = [`${shipmentId}         ${shipmentName}`];

  pdfDoc.setFont('sans-serif');

  y += 10; // top margin
  pdfDoc.setFontSize(25);

  // pdfDoc.text('Box Contents', centerX2, y, 'center');
  pdfDoc.text('Box Contents', 2, y, 'left');

  y += 6;
  pdfDoc.setFontSize(15);
  pdfDoc.setFontStyle('normal');
  // pdfDoc.text(`Units: ${totalQuantity}, ${userName}`, centerX, 0, 'right');
  pdfDoc.text(`Units: ${totalQuantity}, ${userName}`, centerX + 48, y - 6, 'right');

  y -= 4;
  pdfDoc.addImage(barcode, 'PNG', x, y, width - 2, 17);

  y += 21;
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(shipmentId, centerX, y, 'center');

  y += 6;
  pdfDoc.setFontSize(13);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(shipmentName, centerX, y, 'center');


  if (is2D) {
    pdfDoc = handleFnsku2D({ title, pdfDoc, list, x, y, width, locations, height });
  } else {
    pdfDoc = handleFnskuMix2D({ list, pdfDoc, x, y, centerX });
  }

  pdfDoc.setFontSize(10);
  pdfDoc.text(
    'Thank you for shipping with Sales.Support',
    x,
    y + 30.5,
    'left'
  );

  // if (printLocation) {
  //   pdfDoc.line(x, height - 37, width - 1, height - 37);
  //   pdfDoc.setFontSize(70);
  //   pdfDoc.setFontStyle('bold');
  //   pdfDoc.text(locations || 'N/A', centerX, height - 15, 'center');
  //   pdfDoc.setFontStyle('normal');
  //   pdfDoc.setFontSize(20);
  //   pdfDoc.text(dateCreated, centerX, height - 5, 'center');
  // }

  return pdfDoc;
};

const handleFnskuMix2D = ({ list, pdfDoc, x, y, centerX }) => {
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

  return pdfDoc;
}

const handleFnsku2D = ({ title, list, pdfDoc, x, y, width, locations, height }) => {

  y += 8;
  if (title.length > 100) {
    title = title.slice(0, 200).trim() + '...';
  }
  const titleLines = pdfDoc.splitTextToSize(title, width - 10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(titleLines, x + 1, y);
  y += (pdfDoc.getTextDimensions(title).h + 0.4) * titleLines.length;

  y += 2;
  pdfDoc.setFontSize(10);
  pdfDoc.text(list, x + 1, y);

  pdfDoc.line(x + 80, height - 18, width - 3, height - 18);
  pdfDoc.line(x + 80, height - 8, width - 3, height - 8);
  pdfDoc.line(x + 80, height - 8, width - 20.6, height - 18);
  pdfDoc.line(x + 97.6, height - 8, width - 3.2, height - 18);
  pdfDoc.setFontSize(25);
  pdfDoc.setFontStyle('bold');
  pdfDoc.text(`${locations || 'N/A'}`, x + 90, y + 2, 'right');

  return pdfDoc;
}

export default ({
  shipmentId,
  items,
  userName,
  numberOfBox = 1,
  shipmentName,
  title,
  is2D = false,
  locations,
  dateCreated,
  printLocation,
  isEmailValid
}) => {
  const width = 202;
  const height = printLocation ? 288 : 227;

  let pdfDoc = new JsPDF('l', 'mm', [width, height]);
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
      is2D,
      locations,
      dateCreated,
      printLocation,

    });

    if (page < numberOfBox) {
      pdfDoc.addPage([width, height], 'l');
    }
  }


  if (isEmailValid) {
    pdfDoc.save(`${shipmentId || 'CONTENT_LABEL'}.pdf`);
    return;
  } else {
    pdfDoc = pdfDoc.output('datauristring');

    return pdfDoc;
  }
};
