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

  pdfDoc.setFont('sans-serif');

  pdfDoc.line(x, 5, width, 5);

  y += 13; // top margin
  pdfDoc.setFontSize(25);

  pdfDoc.text('Box Contents', centerX, y, 'center');

  y += 6;
  pdfDoc.setFontSize(14);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(`Units: ${totalQuantity}, ${userName}`, centerX, y, 'center');

  y += 2;
  pdfDoc.addImage(barcode, 'PNG', x, y, width - 2, 17);

  y += 22;
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(shipmentId || 'N/A', centerX, y, 'center');

  y += 6;
  pdfDoc.setFontSize(13);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(shipmentName || 'N/A', centerX, y, 'center');

  if (is2D) {
    pdfDoc = handleFnsku2D({ title, pdfDoc, list, x, y, width, locations, height, printLocation });
  } else {
    pdfDoc = handleFnskuMix2D({ list, pdfDoc, x, y, centerX, width, locations, height, printLocation });
  }

  pdfDoc.setFontSize(10);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(
    'Thank you for shipping with Sales.Support',
    x + 0.8,
    y + 21,
    'left'
  );

  return pdfDoc;
};

const handleFnskuMix2D = ({ list, pdfDoc, x, y, centerX, width, locations, height, printLocation }) => {
  y += 5;
  pdfDoc.setFontSize(10);
  let count = list.length;

  if (count > 4) {
    const leftList = list.splice(0, 4);
    pdfDoc.text(leftList, x + 1, y);

    count = list.length;
    if (count > 4) {
      const rightList = list.splice(0, 4);
      rightList.push(`${count - 4} more items`);
      pdfDoc.text(rightList, centerX, y);
    } else {
      pdfDoc.text(list, centerX, y);
    }
    if(printLocation){
      pdfDoc.line(x + 70, height - 9, width - 3, height - 9);
      pdfDoc.line(x + 70, height - 1, width - 3, height - 1);
      pdfDoc.line(x + 70, height - 9, width - 30.6, height - 1);
      pdfDoc.line(x + 97.6, height - 9, width - 3.2, height - 1);
      pdfDoc.setFontSize(25);
      pdfDoc.setFontStyle('bold');
      x = locations.length > 3 ? x + 93 : x + 86;
      pdfDoc.text(`${locations || 'N/A'}`, x , y + 15, 'right');
    }
    // pdfDoc.text(`${locations || 'N/A'}`, x + 116, y + 15, 'right');
  } else {
    if(printLocation){
      pdfDoc.text(list, x + 1, y);
      pdfDoc.line(x + 70, height - 9, width - 3, height - 9);
      pdfDoc.line(x + 70, height - 1, width - 3, height - 1);
      pdfDoc.line(x + 70, height - 9, width - 30.6, height - 1);
      pdfDoc.line(x + 97.6, height - 9, width - 3.2, height - 1);
      pdfDoc.setFontSize(25);
      pdfDoc.setFontStyle('bold');
      x = locations.length > 3 ? x + 93 : x + 86;
      pdfDoc.text(`${locations || 'N/A'}`, x , y + 15, 'right');

    }
  }

  return pdfDoc;
}

const handleFnsku2D = ({ title, list, pdfDoc, x, y, width, locations, height, printLocation }) => {
  y += 6;

  console.log({locations})

  let titleLines = printLocation ?  pdfDoc.splitTextToSize(title, width - 10) : pdfDoc.splitTextToSize(title, width - 7) ;
  titleLines = titleLines.slice(0, 2);
  pdfDoc.setFontStyle('normal');
  pdfDoc.text(titleLines, x + 1, y);
  y += (pdfDoc.getTextDimensions(title).h + 0.4) * titleLines.length;

  y += 1;
  pdfDoc.setFontSize(10);
  pdfDoc.text(list, x + 1, y);

  if(printLocation){
    pdfDoc.line(x + 70, height - 9, width - 3, height - 9);
    pdfDoc.line(x + 70, height - 1, width - 3, height - 1);
    pdfDoc.line(x + 70, height - 9, width - 30.6, height - 1);
    pdfDoc.line(x + 97.6, height - 9, width - 3.2, height - 1);
    pdfDoc.setFontSize(25);
    pdfDoc.setFontStyle('bold');
    x = locations.length > 3 ? x + 93 : x + 86;
    if (titleLines.length > 1) {
      pdfDoc.text(`${locations || 'N/A'}`, x , y + 3, 'right');
    } else {
      pdfDoc.text(`${locations || 'N/A'}`, x , y + 8, 'right');
    }
  }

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
  // isEmailValid
}) => {
  const width = 202;
  const height = printLocation ? 288 : 227;

  let pdfDoc = new JsPDF('l', 'mm', [width, height], true);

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
  for (let page = 1; page <= 1; page++) {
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

    if (page < 1) {
      pdfDoc.addPage([width, height], 'l');
    }
  }

  pdfDoc = pdfDoc.save('datauristring');
  pdfDoc = pdfDoc.output('datauristring');
  return pdfDoc;
};
