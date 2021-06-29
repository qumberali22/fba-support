import React, { useEffect, useState, useMemo } from 'react';
import { Spin, Pagination, PageHeader, Input, Row, Col, Select, Button, Tooltip } from 'antd';
import { AgGridReact } from 'ag-grid-react';
const { Option } = Select;
const Grid = ({
  getPurchasingInvoices,
  setPageNumber,
  setPageSize,
  setSortOptions,
  setFilter,
  pagination,
  total,
  invoices,
  fetching
}) => {
  const formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }
  useEffect(() => {
    getPurchasingInvoices();
  }, []);

  const columnDefinitions = [
    {
      headerName: 'Invoice #',
      field: 'invoice_number',
      width: 240,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Order',
      children: [{
          headerName: 'Quantity',
          field: 'total_order_quantity',
          width: 240,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        }, {
          headerName: 'Cost',
          field: 'total_order_quantity_cost',
          width: 240,
          cellRenderer: ({ value }) => value ? `$ ${value}` : 'N/A'
        }
      ]
    }, {
      headerName: 'Received',
      children: [{
          headerName: 'Quantity',
          field: 'total_quantity_received_in_warehouse',
          width: 240,
          exportRenderer: ({ value }) => this.formatAmount(value),
        }, {
          headerName: 'Cost',
          field: 'total_quantity_received_in_warehouse_cost',
          width: 240,
          cellRenderer: ({ value }) => value ? `$ ${value}` : 'N/A'
        }
      ]
    },
  ];

  const onPageSizeChange = (current, pageSize) => {
    setPageNumber(1);
    setPageSize(pageSize);
    getPoInvoices();
  }

  const onPageChange = (pageNumber) => {
    setPageNumber(pageNumber);
    getPoInvoices();
  }

  const onSortChange = (params) => {
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getPoInvoices();
  }

  const refreshGrid = () => {
    getPoInvoices();
  }

  const defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  const gridReady = (params) => {
    window.grid = params;
    setGridApi(params.api);
    setColumnApi(params.columnApi);
  }

  const setKeywordFilter = _.debounce(({ target: { value } }) => {
    setFilter({
      value,
      field: 'keyword',
      operator: 'contains',
    });
    setPageNumber(1);
    getPoInvoices();
  }, 500)

  return (
    <div id='mainDivPoInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
      <PageHeader
        style={{ height: '54px' }}
        title='Invoices'
        extra={[
          <Input
            key='2'
            onChange={(e) => { e.persist(); setKeywordFilter(e); }}
            placeholder="Search by Invoice #"
            style={{ width: 330 }}
          />
        ]}
      />
      <Spin tip='Loading...' spinning={fetching}>
        <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
          <AgGridReact
            reactNext={true}
            onGridReady={gridReady}
            rowSelection='multiple'
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={columnDefinitions}
            rowData={invoices}
            rowHeight={30}
            enableCellTextSelection={true}
            getRowNodeId={({ id }) => id}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
            defaultColDef={defaultColDef}
            onSortChanged={onSortChange}
          />
        </div>
      </Spin>
      <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
        <Row gutter={24}>
          <Col span={22}>
            <Pagination
              style={{ float: 'right' }}
              current={pagination.pageNumber}
              defaultPageSize={pagination.pageSize}
              pageSizeOptions={['25', '50', '100']}
              showSizeChanger
              onShowSizeChange={onPageSizeChange}
              showQuickJumper
              total={total}
              onChange={onPageChange}
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
            />
          </Col>
          <Col span={1}>
            <div>
              <Button onClick={refreshGrid} key="2" type="primary" icon="reload"></Button>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
}

export default Grid;
