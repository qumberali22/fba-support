import React from 'react';
import { Drawer } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';

const columnDefinitions = [{
    headerName: 'ID',
    field: 'id',
    width: 90
  },{
    headerName: 'ASIN',
    field: 'asin',
    width: 120,
    cellRenderer: ({ value }) => value || 'N/A'
  },{
    headerName: 'SKU',
    field: 'sku',
    width: 190,
    cellRenderer: ({ value }) => value || 'N/A'
  },{
    headerName: 'Name',
    field: 'vendortitle',
    width: 220,
    cellRenderer: ({ value }) => value || 'N/A'
  },{
    headerName: 'UPC',
    field: 'upc',
    width: 150,
    cellRenderer: ({ value }) => value || 'N/A'
  },{
    headerName: 'Cost',
    field: 'cost',
    width: 110,
    cellRenderer: ({ value }) => value && value >= 0 ? formatAmount(value) : 'N/A'
  },{
    headerName: 'Order',
    children: [{
      headerName: 'Quantity',
      field: 'order_quantity',
      width: 100,
      pinned: 'right',
      cellRenderer: ({ value }) => (!value || value < 0) ? 'N/A' : value
    },{
        headerName: 'Cost',
        field: 'order_cost',
        width: 130,
        pinned: 'right',
        cellRenderer: ({ value }) => value && value >= 0 ? formatAmount(value) : 'N/A'
    }]
  }
];

const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const defaultColDef = {
  resizable: true
}

const PoItemsDrawer = (props) => {
  const { isPoItemsDrawerVisible, setPoItemsDrawerVisible, selectedPoItems, setPoItems } = props;
  return (
    <Drawer
      title='PO Items'
      width='70%'
      footer={null}
      bodyStyle={{ height: 'calc(100% - 55px - 50px)' }}
      style={{marginTop:'55px'}}
      closable={true}
      onClose={() => {
        setPoItemsDrawerVisible(false);
        setPoItems([]);
      }}
      maskClosable={false}
      destroyOnClose
      visible={isPoItemsDrawerVisible}>
        <div style={{ height: '100%' }}>
          <div className='ag-theme-balham' style={{ height: '100%' }}>
            <AgGridReact
              reactNext={true}
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={columnDefinitions}
              rowData={selectedPoItems}
              rowHeight={30}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressScrollOnNewData={true}
              defaultColDef={defaultColDef}
            />
          </div>
        </div>
    </Drawer>
  );
}

export default PoItemsDrawer;