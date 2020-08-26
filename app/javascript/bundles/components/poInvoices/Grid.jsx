import React, { useEffect, useState, useMemo } from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Pagination, PageHeader, Input, Row, Col, Select, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';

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

const formatAmount = (amount) => {
  let value = 'N/A';
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }
  return value;
}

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
    }, {
      headerName: 'Po Name',
      width: 150,
      cellRenderer: ({ data }) => {
        const { po_names } = data || {};
        if (po_names && po_names.length) {
          return po_names.join(', ');
        }
        return 'N/A';
      }
    }, {
      headerName: 'Total Pos',
      width: 150,
      cellRenderer: ({ data }) => {
        const { po_names } = data || {};
        if (po_names && po_names.length) {
          return po_names.join(', ');
        }
        return 'N/A';
      }
    }, {
      headerName: 'Ship From Location',
      children: [{
        headerName: 'Name',
        field: 'inbound_shipment.name',
        width: 100
      }, {
        headerName: ' Address Line 1',
        field: 'inbound_shipment.address_line1',
        width: 100
      }, {
        headerName: 'City',
        field: 'inbound_shipment.city',
        width: 100
      }, {
        headerName: 'State',
        field: 'inbound_shipment.state_or_province_code',
        width: 80
      }, {
        headerName: 'Zip Code',
        field: 'inbound_shipment.postal_code',
        width: 100
      }
      ]
    }, {
      headerName: 'Shipment ID',
      field: 'shipment_id',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Shipment Name',
      field: 'shipment_name',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKUs',
      field: 'inbound_shipment.sku_count',
      width: 80,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Units',
      field: 'inbound_shipment.ship_qty',
      width: 80,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Total Product Cost',
      field: 'ship_cost',
      width: 150,
      cellRenderer: ({ value }) => {
        return formatAmount(value);
      }
    }, {
      headerName: 'Total Prep Cost',
      field: 'prep_total',
      width: 150,
      cellRenderer: ({ value }) => {
        return formatAmount(value);
      }
    }, {
      headerName: 'Total Invoice',
      field: 'total',
      width: 120,
      cellRenderer: ({ value }) => {
        return formatAmount(value);
      }
    }, {
      headerName: 'Created At',
      field: 'created_at',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Paid Date',
      field: 'paid_date',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Approval Date',
      field: 'approval_date',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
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
    getCustomerInvoices();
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
        title='PO Invoices'
        extra={[
          <Select
            key='1'
            maxTagTextLength={10}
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
            placeholder="Search by Invoice/ShipmentID/Shipment Name"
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
