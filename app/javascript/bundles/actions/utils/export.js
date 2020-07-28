import xlsx from 'xlsx';
import { get } from 'lodash';

export const exportAsXlsx = ({ gridData, columns, sheetName = 'Data', fileName = Date.now() }) => {
  const xlsxData = gridData.map((data) => {
    return columns.map(({ field, cellRenderer, exportRenderer }) => {
      const value = get(data, field, 'N/A');
      if (exportRenderer) return exportRenderer({ value, data });
      else if (cellRenderer) return cellRenderer({ value, data });
      return value;
    });
  });

  xlsxData.unshift(columns.map(({ headerName }) => headerName));

  const worksheet = xlsx.utils.aoa_to_sheet(xlsxData);
  worksheet['!cols'] = columns.map(({ width }) => ({ wpx: width }));;
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, sheetName);

  xlsx.writeFile(workbook, `${fileName}.xlsx`);
}
