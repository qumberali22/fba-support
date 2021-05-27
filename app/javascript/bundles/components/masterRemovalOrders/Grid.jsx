import PropTypes from 'prop-types';
import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Tag, Spin, Pagination, Tooltip, Switch, Icon, PageHeader, Input, Row, Col, Select, Button, notification } from 'antd';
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

class Grid extends React.Component {
  componentDidMount() {
    const { getMasterRemovalOrders, getUsers } = this.props;
    getMasterRemovalOrders();
    getUsers();
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  formatPercent = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `${value}%`;
    }
    return value;
  }

  columnDefinitions = [
    {
      headerName: 'User',
      field: 'user.full_name',
      width: 120,
      cellRenderer: ({ value }) => (value ? value : 'N/A')
    },
    {
      headerName: 'Title',
      width: 250,
      cellRenderer: ({ data }) => {
        const { small_image, item_name } = data.label_data || {};
        return `<img style='margin-right:10px' width='30px' height='30px' src='${small_image ? small_image : '/assets/no-image.png'}' />${item_name || 'N/A'}`;
      }
    },
    {
      headerName: 'Order',
      children: [
        {
          headerName: 'Tracking ID',
          field: 'tracking_number',
          width: 170,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'FNSKU',
          field: 'seller_sku.fnsku',
          width: 120,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'SKU',
          field: 'seller_sku.sku',
          width: 130,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'ID',
          field: 'order_id',
          width: 100,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }
      ]
    }, {
      headerName: 'Recent Vendor',
      field: 'seller_sku.recent_vendor.name',
      width: 130,
      cellRenderer: ({ value }) => (value ? value : 'N/A')
    }, {
      headerName: 'Disposition',
      field: 'disposition',
      width: 100,
      cellRenderer: ({ value }) => (value ? value : 'N/A')
    }, {
      headerName: 'Relabeled as',
      children: [
        {
          headerName: 'New ASIN',
          field: 'relist_asin',
          width: 120,
          cellRenderer: ({ value, data }) => {
            const { relist_status } = data;

            if (!relist_status || relist_status === 'Completed') {
              return (value ? value : 'N/A')
            }
            return 'N/A';
          }
        }, {
          headerName: 'New SKU',
          field: 'relist_sku',
          width: 130,
          cellRenderer: ({ value, data }) => {
            const { relist_status } = data;

            if (!relist_status || relist_status === 'Completed') {
              return (value ? value : 'N/A')
            }
            return 'N/A';
          }
        }
      ]
    }, {
      headerName: 'Shipped',
      field: 'shipped_quantity',
      width: 90,
      cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
    }, {
      headerName: 'Received Quantity',
      children: [
        {
          headerName: 'Total',
          field: 'received_quantity',
          width: 80,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Sellable',
          field: 'sellable_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Unsellable',
          field: 'unsellable_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }
      ]
    }, {
      headerName: 'Inventory Action',
      field: 'inventory_action',
      width: 130,
      pinned: 'right',
      cellRenderer: ({ value }) => (value ? value : 'N/A')
    }, {
      headerName: 'Date',
      children: [
        {
          headerName: 'Updated',
          field: 'updated_at',
          width: 150,
          cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
        }, {
          headerName: 'Requested',
          field: 'request_date',
          width: 120,
          cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
        }
      ]
    }, {
      headerName: 'Actions',
      width: 90,
      pinned: 'right',
      cellRendererFramework: ({ data }) => {
        const { tracking_number } = data || {};

        return (
          <Tooltip title='Go To FBA Removal Page'>
            <Button
              size='small'
              icon='link'
              onClick={() => window.open(`/react/fba_removal_shipments/${tracking_number}`, 'blank')}
            />
          </Tooltip>
        )
      }
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getMasterRemovalOrders } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getMasterRemovalOrders();
  }

  onPageChange = (pageNumber) => {
    const { getMasterRemovalOrders, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getMasterRemovalOrders();
  }

  refreshGrid = () => {
    const { getMasterRemovalOrders } = this.props;
    getMasterRemovalOrders();
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  selectInventoryActionFilter = (inventoryAction) => {
    const { setInventoryActionFilter, getMasterRemovalOrders, setPageNumber } = this.props;
    setInventoryActionFilter(inventoryAction);
    setPageNumber(1);
    getMasterRemovalOrders();
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getMasterRemovalOrders } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getMasterRemovalOrders();
  }, 500)

  selectUserFilter = (userId) => {
    const { setUserFilter, setPageNumber, getMasterRemovalOrders } = this.props;

    setUserFilter(Number(userId));
    setPageNumber(1);
    getMasterRemovalOrders();
  }

  render() {
    const { pagination, total_records, fba_removal_shipments, fetching, users } = this.props;
    let usersList = [];
    if (users && users.length) {
      usersList = users.map(({ id, full_name, email }) => {
        full_name = ((full_name === '' || full_name === ' ') ? null : full_name);
        let label = email;
        if (full_name) label = `${full_name}${email}`;
        return (
          <Option key={id} value={id} label={label}>
            <div>{full_name}</div>
            <div style={{ fontSize: "13px" }}>{email}</div>
          </Option>
        );
      });
    }
    return (
      <div id='mainDivForMasterRemovalOrdersModule' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Removals'
          extra={[
            <Select
              key='1'
              maxTagTextLength={10}
              getPopupContainer={trigger => trigger.parentNode}
              showSearch
              allowClear
              optionFilterProp='label'
              style={{ width: '180px', marginRight: 10 }}
              placeholder='Search by Users'
              onChange={this.selectUserFilter}
            >
              {usersList && usersList}
            </Select>,
            <Select
              key='2'
              allowClear
              getPopupContainer={trigger => trigger.parentNode}
              style={{ width: '208px', marginRight: 10 }}
              placeholder='Search by Inventory action'
              onChange={this.selectInventoryActionFilter}>
              <Option value='PUT_TO_STORAGE'>PUT TO STORAGE</Option>
              <Option value='DISPOSE'>DISPOSE</Option>
              <Option value='SHIP_BACK'>SHIP BACK</Option>
            </Select>,
            <Input key='3' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search by FNSKU/SKU/OrderID/Tracking ID" style={{ width: 289 }} />,
          ]}
        />
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={fba_removal_shipments}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              defaultColDef={this.defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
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
                onShowSizeChange={this.onPageSizeChange}
                showQuickJumper
                total={total_records}
                onChange={this.onPageChange}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    );
  }
}

export default Grid;



