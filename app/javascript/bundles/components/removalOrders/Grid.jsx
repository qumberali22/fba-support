import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, notification, Modal, Typography, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import customDropDown from '../ag-grid/dropDownSelector';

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

let nodeToBeUpdated;

class Grid extends React.Component {
  componentDidMount() {
    const { getRemovalOrders } = this.props;
    getRemovalOrders();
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

  // componentDidUpdate(prevProps) {
  //   const { fetching, fba_removal_orders, updateRemovalOrder } = this.props;
  //   if (!fetching && this.gridApi) {
  //     if (fba_removal_orders && fba_removal_orders.length > 0) {
  //       if (nodeToBeUpdated && updateRemovalOrder && (!(isEmpty(updateRemovalOrder)))) {
  //         nodeToBeUpdated.data = updateRemovalOrder;
  //         this.gridApi.redrawRows({
  //           rowNodes: [nodeToBeUpdated]
  //         });

  //         nodeToBeUpdated = undefined;
  //         const { clearUpdatedRow } = this.props;
  //         clearUpdatedRow();
  //       }
  //     }
  //   }
  // }

  updateInventoryAction = (params) => {
    const { newValue, oldValue } = params;
    if (newValue !== oldValue) {
      const { data, colDef, node } = params;
      const { field } = colDef;
      const { id } = data;
      
      nodeToBeUpdated = node;
      const { updateRemovalOrder, getRemovalOrders } = this.props;
      updateRemovalOrder(id,field,newValue).then(() => {
        getRemovalOrders();
      });
      return true;
    }

    return false;
  }

  columnDefinitions = [
    {
      headerName: 'Order',
      children: [
        {
          headerName: 'FNSKU',
          field: 'fnsku',
          width: 120,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'SKU',
          field: 'sku',
          width: 210,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'ID',
          field: 'order_id',
          width: 120,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'Status',
          field: 'order_status',
          width: 90,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }
      ]
    }, {
      headerName: 'Disposition',
      field: 'disposition',
      width: 110,
      cellRenderer: ({ value }) => (value ? value : 'N/A')
    }, {
      headerName: 'Removal Fee',
      field: 'removal_fee',
      width: 120,
      cellRenderer: ({value}) => this.formatAmount(value),
    },{
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Received',
          field: 'received_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Requested',
          field: 'requested_quantity',
          width: 100,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Shipped',
          field: 'shipped_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Cancelled',
          field: 'cancelled_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Disposed',
          field: 'disposed_quantity',
          width: 80,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'In process',
          field: 'in_process_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }
      ]
    },{
      headerName: 'Date',
      children: [
        {
          headerName: 'Updated',
          field: 'last_updated_date',
          width: 180,
          cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
        }, {
          headerName: 'Requested',
          field: 'request_date',
          width: 180,
          cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
        }
      ]
    }, {
      headerName: 'Inventory Action',
      field: 'inventory_action',
      width: 190,
      pinned: 'right',
      valueSetter: this.updateInventoryAction,
      cellRendererFramework: customDropDown
    }
  ];

  onPageSizeChange = (current, pageSize) => {
  }

  onPageChange = (pageNumber) => {
  }

  onSortChange = (params) => {
  }

  onFilterChange = (params) => {
  }

  refreshGrid = () => {
    const { getRemovalOrders } = this.props;
    getRemovalOrders();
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

  render() {
    const { fba_removal_orders, fetching, total_records, pagination } = this.props;
    const { pageSize, pageNumber } = pagination;
    return (
      <div id='mainDivForRemovalOrders' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Removal Orders'
          extra={[
            <Input style={{width:'250px'}} key='1' placeholder='Search by ID'></Input>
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
              rowData={fba_removal_orders}
              rowHeight={30}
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
                current={pageNumber}
                defaultPageSize={pageSize}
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



