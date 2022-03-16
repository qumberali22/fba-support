import React, { useEffect, useState, useMemo } from 'react';
import { Spin, Pagination, PageHeader, Input, Row, Col, Select, Button, Tooltip } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import _ from 'lodash';

import getPoInvoice from '../../../utils/invoices/poInvoice';
import { formatDefaultCurrency } from '../../../utils/format';

const { Option } = Select;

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

const Grid = ({
  getPoInvoices,
  getUsers,
  setPageNumber,
  setPageSize,
  setSortOptions,
  setFilter,
  users,
  pagination,
  total,
  invoices,
  fetching
}) => {
  const [gridApi, setGridApi] = useState();
  const [columnApi, setColumnApi] = useState();

  useEffect(() => {
    getPoInvoices();
    getUsers();
  }, []);

  const columnDefinitions = [
    {
      headerName: 'Invoice #',
      field: 'invoice_number',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'User',
      field: 'name',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Total Pos',
      field: 'po_count',
      width: 150,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Vendor',
      children: [
        {
          headerName: 'On Order',
          children: [
            {
              headerName: 'Cost',
              field: 'order_cost',
              width: 100,
              cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
            },
            {
              headerName: 'Quantity',
              field: 'ordered_quantity',
              width: 100,
              cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
            }
          ].reverse()
        },
        {
          headerName: 'On Invoice',
          children: [
            {
              headerName: 'Cost',
              field: 'invoiced_cost',
              width: 100,
              cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
            },
            {
              headerName: 'Quantity',
              field: 'invoiced_quantity',
              width: 100,
              cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
            }
          ].reverse()
        }
      ]
    },
    {
      headerName: 'Warehouse',
      children: [
        {
          headerName: 'Pending',
          children: [
            {
              headerName: 'Cost',
              field: 'warehouse_pending_cost_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
            },
            {
              headerName: 'Quantity',
              field: 'warehouse_pending_quantity_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
            }
          ].reverse()
        },
        {
          headerName: 'Received',
          children: [
            {
              headerName: 'Cost',
              field: 'warehouse_received_cost_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
            },
            {
              headerName: 'Quantity',
              field: 'warehouse_received_quantity_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
            }
          ].reverse()
        },
        {
          headerName: 'Shipped',
          children: [
            {
              headerName: 'Cost',
              field: 'shipped_to_amz_cost_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
            },
            {
              headerName: 'Quantity',
              field: 'shipped_to_amz_in_units',
              width: 100,
              cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
            }
          ].reverse()
        }
      ]
    },
    {
      headerName: 'Amazon Received',
      children: [
        {
          headerName: 'Cost',
          field: 'amz_received_cost_in_units',
          width: 100,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Quantity',
          field: 'amz_received_quantity_in_units',
          width: 100,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
        }
      ].reverse()
    },
    {
      headerName: 'Charged',
      children: [
        {
          headerName: 'Cost',
          field: 'charged_cost',
          width: 100,
          cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }) : 'N/A'
        },
        {
          headerName: 'Quantity',
          field: 'charged_quantity',
          width: 100,
          cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
        }
      ].reverse()
    },
    {
      headerName: 'Actions',
      width: 90,
      pinned: 'right',
      cellRendererFramework: ({ data }) => {
        // const {
        //   invoice_number,
        //   name,
        //   order_cost,
        //   ordered_quantity,
        //   shipped_to_amz_cost_in_units,
        //   shipped_to_amz_in_units,
        //   po_count,
        //   warehouse_received_quantity_in_units,
        //   warehouse_received_cost_in_units
        // } = data;
        return (
          <div>
            <Tooltip title='Download Po Invoice'>
              <Button
                icon='download'
                size='small'
                onClick={() => {
                  getPoInvoice({ data })
                }}
              />
            </Tooltip>
          </div>
        )
      }
    }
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

  const selectUserFilter = (userId) => {
    setFilter({
      value: Number(userId),
      field: 'user_id',
      operator: 'in'
    });
    setPageNumber(1);
    getPoInvoices();
  }

  const userOptions = useMemo(() => {
    return users.map(({ id, full_name, email }) => {
      full_name = full_name && full_name.trim();
      let label = email;
      if (full_name) label = `${full_name}${email}`;
      return (
        <Option key={id} value={id} label={label}>
          <div>{full_name}</div>
          <div style={{ fontSize: "13px" }}>{email}</div>
        </Option>
      );
    });
  }, [users]);

  return (
    <div id='mainDivPoInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
      <PageHeader
        style={{ height: '54px' }}
        title='Reconciliation'
        extra={[
          <Select
            key='1'
            maxTagTextLength={10}
            getPopupContainer={trigger => trigger.parentNode}
            showSearch
            allowClear
            optionFilterProp="label"
            style={{ width: '200px', marginRight: 10 }}
            placeholder='Search by Users'
            onChange={selectUserFilter}>
            {userOptions}
          </Select>,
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
            sideBar={sideBar}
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
