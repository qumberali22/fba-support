import React, { useEffect } from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Pagination, PageHeader, Row, Col, Button, Tag, Tooltip } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const sideBar = {
  toolPanels: [{
    id: 'columns',
    labelDefault: 'Columns',
    labelKey: 'columns',
    iconKey: 'columns',
    toolPanel: 'agColumnsToolPanel',
    toolPanelParams: {
      suppressPivots: true,
      suppressPivotMode: true,
      suppressValues: true
    }
  }, {
    id: 'filters',
    labelDefault: 'Filters',
    labelKey: 'filters',
    iconKey: 'filter',
    toolPanel: 'agFiltersToolPanel'
  }],
  defaultToolPanel: false
};

let gridApi;
let columnApi;

const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

const refreshGrid = (props) => {
  const { getDropShips } = props;
  getDropShips();
}

const onPageSizeChange = (current, pageSize, props) => {
  const { setPageNumber, setPageSize, getDropShips } = props;
  setPageNumber(1);
  setPageSize(pageSize);
  getDropShips();
}

const onPageChange = (pageNumber, props) => {
  const { getDropShips, setPageNumber } = props;
  setPageNumber(pageNumber);
  getDropShips();
}

const defaultColDef = {
  resizable: true,
  sortable: false
}

const gridReady = (params) => {
  window.grid = params;
  gridApi = params.api;
  columnApi = params.columnApi;
}

const columnDefinitions = [
  {
    headerName: '',
    field: '',
    menuTabs: [],
    pinned: true,
    width: 40,
    checkboxSelection: true,
    headerCheckboxSelection: true
  }, {
    headerName: 'Site Name',
    field: 'site_name',
    width: 140,
    cellRenderer: ({ value }) => {
      if (value){
        return value;
      }
      return 'N/A';
    }
  }, {
    headerName: 'Identifier',
    children: [
      {
        headerName: 'Site',
        field: 'site_identifier',
        width: 160,
        cellRenderer: ({ value }) => {
          if (value){
            return value;
          }
          return 'N/A';
        }
      },
      {
        headerName: 'Amazon',
        field: 'amazon_identifier',
        width: 160,
        cellRenderer: ({ value }) => {
          if (value){
            return value;
          }
          return 'N/A';
        }
      }
    ]
  }, {
    headerName: 'Process Status',
    field: 'process_status',
    width: 130,
    cellRendererFramework: ({ value }) => {
      return (
        <div>
          {
            value ? 
              <Tag color={
                value === 'Added' ? '#2B3BFF' : 
                (value === 'Done' ? '#00A32C' : '#EE3E3E')}>
                {value === 'Added' ? 'Processing' : value}
              </Tag> : 'N/A'
          }
        </div>
      );
    }
  }, {
    headerName: 'Current',
    children: [
      {
        headerName: 'Price',
        field: 'current_price',
        width: 100,
        cellRenderer: ({ value }) => formatAmount(value)
      },
      {
        headerName: 'Bundle Quantity',
        field: 'bundle_quantity',
        width: 100,
        cellRenderer: ({ value }) => formatAmount(value)
      },
      {
        headerName: 'Quantity',
        field: 'current_quantity',
        width: 100,
        cellRenderer: ({ value }) => {
          if (value || value === 0) {
            return value;
          }
          return 'N/A';
        }
      }
    ]
  },{
    headerName: 'Error Message',
    field: 'error_message',
    width: 180,
    cellRendererFramework: ({ value }) => {
      if (value){
        return (
          <Tooltip placement="topLeft" title={value}>
            {value}
          </Tooltip>
        );
      }
      return <div>N/A</div>;
    }
  }, {
    headerName: 'Last Updated At',
    field: 'last_updated_at',
    width: 150,
    cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
  }, {
    headerName: 'Updated on Amazon At',
    field: 'updated_on_amazon_at',
    width: 210,
    pinned: 'right',
    cellRenderer: ({ value }) => (value ? moment(value).format('MMM, DD YYYY hh:mm:ss A') : 'N/A')
  }, {
    headerName: 'Website Fetched At',
    field: 'website_fetched_at',
    width: 190,
    pinned: 'right',
    cellRenderer: ({ value }) => (value ? moment(value).format('MMM, DD YYYY hh:mm:ss A') : 'N/A')
  }
];

const Grid = (props) => {
  const { dropShipGrid, getDropShips } = props;
  const { pagination, total_records, dropShips, fetching } = dropShipGrid;

  useEffect(() => {
    getDropShips();
  }, []);
  return (
    <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
      <PageHeader
        style={{ height: '54px' }}
        title='Drop Ships'
      />
      <div style={{ height: 'calc(100% - 54px)' }}>
        <div id='mainDivForDropShipsGrid' style={{ height: 'calc(100% - 28px)' }}>
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={columnDefinitions}
                rowData={dropShips}
                rowHeight={30}
                enableCellTextSelection={true}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                sideBar={sideBar}
                defaultColDef={defaultColDef}
              />
            </div>
          </Spin>
        </div>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '28px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                disabled={fetching}
                style={{ float: 'right' }}
                current={pagination.pageNumber}
                defaultPageSize={pagination.pageSize}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={(current, pageSize) => onPageSizeChange(current, pageSize, props)}
                showQuickJumper
                total={total_records}
                onChange={(pageNumber) => onPageChange(pageNumber, props)}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={() => refreshGrid(props)} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </div>
  );
};

export default Grid;
