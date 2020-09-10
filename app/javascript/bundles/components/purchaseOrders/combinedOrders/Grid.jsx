import React, { useEffect } from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Tag, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { formatDefaultCurrency } from '../../../../utils/format';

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
  const { getCombinedOrders } = props;
  getCombinedOrders();
}

const onPageSizeChange = (current, pageSize, props) => {
  const { setPageNumber, setPageSize, getCombinedOrders } = props;
  setPageNumber(1);
  setPageSize(pageSize);
  getCombinedOrders();
}

const onPageChange = (pageNumber, props) => {
  const { getCombinedOrders, setPageNumber } = props;
  setPageNumber(pageNumber);
  getCombinedOrders();
}

const defaultColDef = {
  resizable: true,
  sortable: false
}

const selectUserFilter = (userId, props) => {
  const { setUserNameFilter, setPageNumber, getCombinedOrders } = props;
  if(userId){
    setUserNameFilter(Number(userId));
    setPageNumber(1);
    getCombinedOrders();
  }
  else {
    setUserNameFilter(Number(userId));
    setPageNumber(1);
    getCombinedOrders();
  }

}

const gridReady = (params) => {
  window.grid = params;
  gridApi = params.api;
  columnApi = params.columnApi;
}

const onKeywordFilterChange = _.debounce(function (event, props) {
  const { setKeywordFilter, setPageNumber, getCombinedOrders } = props;
  const keyword = event.target.value;
  setKeywordFilter(keyword);
  setPageNumber(1);
  getCombinedOrders();
}, 500)

const columnDefinitions = [
  {
    headerName: '',
    field: '',
    menuTabs: [],
    pinned: true,
    width: 40,
    checkboxSelection: true,
    headerCheckboxSelection: true
  },
  {
    headerName: 'OrderID',
    field: 'order_id',
    width: 130,
    cellRenderer: ({ value }) => {
      if (value) {
        return value;
      }
      return 'N/A';
    }
  }, {
    headerName: 'PO Code',
    field: 'po_code',
    width: 130,
    cellRenderer: ({ value }) => {
      if (value) {
        return value;
      }
      return 'N/A';
    }
  }, {
    headerName: 'Customer',
    field: 'name',
    width: 180,
    cellRenderer: ({ value }) => {
      if (value) {
        return value;
      }
      return 'N/A';
    }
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
            cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }): 'N/A'
          },
          {
            headerName: 'Quantity',
            field: 'order_quantity',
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
            cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }): 'N/A'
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
            cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }): 'N/A'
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
            cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }): 'N/A'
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
            cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }): 'N/A'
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
        cellRenderer: ({ value }) => (value || value == 0) ? formatDefaultCurrency({ value }): 'N/A'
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
        cellRenderer: ({ value }) => formatAmount(value)
      },
      {
        headerName: 'Quantity',
        field: 'charged_quantity',
        width: 100,
        cellRenderer: ({ value }) => (value && (value > 0)) ? value : 'N/A'
      }
    ]
  },
];

const getUsersList = (users) => {
  let usersList = [];
  if (users && users.length) {
    usersList = users.map(({ id, full_name }) => {
      if (full_name && full_name !== " "){
        let user_name;
        user_name = full_name.trim();
        return <Option key={id} value={id}>
          {user_name}
        </Option>
      } 
    });
  }
  return usersList;
};

const Grid = (props) => {
  const { 
    pagination, 
    total_records, 
    combinedOrders, 
    users, 
    fetching, 
    fetchingUsers, 
    getCombinedOrders, 
    getUsers 
  } = props;
  
  useEffect(() => {
    getUsers();
    getCombinedOrders();
  }, []);
  const usersList = getUsersList(users);
  return (
    <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
      <PageHeader
        style={{ height: '54px' }}
        title='Combined Orders'
        extra={[
          <Select
            key="1"
            loading={fetchingUsers}
            showSearch
            allowClear
            optionFilterProp="children"
            style={{ width: "190px", marginRight: 5 }}
            placeholder="Select User"
            onChange={(userId) => selectUserFilter(userId, props)}
          >
            {usersList}
          </Select>,
          <Input
            key="2"
            onChange={(e) => {
              e.persist();
              onKeywordFilterChange(e, props);
            }}
            placeholder="Search by OrderID"
            style={{ width: 250 }}
          />
        ]}
      />
      <div style={{ height: 'calc(100% - 54px)' }}>
        <div id='mainDivForCombinedOrders' style={{ height: 'calc(100% - 28px)' }}>
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={gridReady}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={columnDefinitions}
                rowData={combinedOrders}
                rowHeight={30}
                enableCellTextSelection={true}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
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