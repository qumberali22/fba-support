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
  worksheet['!cols'] = columns.map(({ width }) => ({ wpx: width }));
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, sheetName);

  xlsx.writeFile(workbook, `${fileName}.xlsx`);
}

export const exportStatsAsXlsx = (
  [
    { po_gridData, po_columns, po_sheetName = 'Data1', fileName = Date.now() },
    { loc_gridData, loc_columns, loc_sheetName = 'Data2' }
  ]) => {

  const po_xlsxData = po_gridData.map(({ name, total_cost }) => {
    return po_columns.map((item) => {
      if (item === 'PO Stats') return name;
      else if (item === 'Cost') return total_cost;
    });
  });

  const loc_xlsxData = loc_gridData.map(({ name, total_cost }) => {
    return loc_columns.map((item) => {
      if (item === 'Location Stats') return name;
      else if (item === 'Cost') return total_cost;
    });
  });

  po_xlsxData.unshift(po_columns.map((header) => header));
  loc_xlsxData.unshift(loc_columns.map((header) => header));

  const po_worksheet = xlsx.utils.aoa_to_sheet(po_xlsxData);
  const loc_worksheet = xlsx.utils.aoa_to_sheet(loc_xlsxData);

  po_worksheet['!cols'] = po_columns.map(() => ({ wpx: 200 }));
  loc_worksheet['!cols'] = loc_columns.map(() => ({ wpx: 200 }));

  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, po_worksheet, po_sheetName);
  xlsx.utils.book_append_sheet(workbook, loc_worksheet, loc_sheetName);

  xlsx.writeFile(workbook, `${fileName}.xlsx`);
}

export const exportCreditAmountSummaryAsXlsx = ({
  po_gridData,
  po_columns,
  po_sheetName = 'Data',
  fileName = Date.now()
}) => {

  let creditSum = 0;
  const po_xlsxData = po_gridData.map(({ full_name, credit_amount }) => {
    creditSum += credit_amount;
    return po_columns.map((item) => {
      if (item === 'User Name') return full_name;
      else if (item === 'Credit Amount') return credit_amount;
    });
  });

  po_xlsxData.unshift(po_columns.map((header) => header));
  po_xlsxData.unshift(['', ''].map((header) => header));
  po_xlsxData.unshift(['Total Credit Amount', creditSum].map((header) => header));

  const po_worksheet = xlsx.utils.aoa_to_sheet(po_xlsxData);

  po_worksheet['!cols'] = po_columns.map(() => ({ wpx: 200 }));

  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, po_worksheet, po_sheetName);

  xlsx.writeFile(workbook, `${fileName}.xlsx`);
}
