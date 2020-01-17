import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import { Spin, Pagination, Tag, PageHeader, Input, Row, Col, Select, Button, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { connect } from 'react-redux';
import * as actions from '../../actions/stagingInventory';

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
    const { getStagingInventory, getUsersForFilter } = this.props;
    getStagingInventory()
      .then(() => {
        getUsersForFilter()
      });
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
      headerName: 'Product',
      children: [
        {
          headerName: 'Title',
          field: 'vendoritem.vendorasin.name',
          width: 300,
          cellRenderer: ({ data, value }) => {
            const { vendoritem } = data || {};
            const { vendorasin } = vendoritem || {};
            const { small_image } = vendorasin || {};
            return `<img style='margin-right:10px' width='30px' height='30px' src='${small_image ? small_image : '/assets/no-image.png'}' />${value}`;
          }
        },{
          headerName: 'ASIN',
          field: 'vendoritem.asin',
          width: 120,
          cellRenderer: ({ value }) => value && value.length ? value : 'N/A'
        },{
          headerName: 'SKU',
          field: 'vendoritem.seller_sku.sku',
          width: 120,
          cellRenderer: ({ value }) => value && value.length ? value : 'N/A'
        },{
          headerName: 'FNSKU',
          field: 'vendoritem.seller_sku.fnsku',
          width: 120,
          cellRenderer: ({ value }) => value && value.length ? value : 'N/A'
        }
      ]
    },{
      headerName: 'Quantity',
      field: 'quantity',
      width: 110,
      cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
    },{
        headerName: 'Stageable type',
        field: 'stage_status',
        width: 140,
        cellRendererFramework: ({ value }) => {
          if (value) {
            return <Tag color={value === 'PendingPo' ? 'magenta' : 'red'}>{value}</Tag>;
          }
          return 'N/A';
        }
    },{
        headerName: 'Quantity',
        children: [
          {
            headerName: 'Order',
            field: 'stageable_object.order_quantity',
            width: 110,
            cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
          }, {
            headerName: 'Received',
            field: 'received_quantity',
            width: 110,
            cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
          }, {
            headerName: 'Damaged',
            field: 'stageable_object.damaged_qty',
            width: 110,
            cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
          },{
            headerName: 'Paid',
            field: 'stageable_object.paid_qty',
            width: 110,
            cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
          },{
            headerName: 'Warehouse invoiced',
            field: 'stageable_object.warehouse_invoiced_qty',
            width: 155,
            cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
          },{
            headerName: 'Remained',
            field: 'stageable_object.remained',
            width: 110,
            cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
          }, {
            headerName: 'Mispick',
            field: 'stageable_object.mispick_qty',
            width: 110,
            cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
          }, {
            headerName: 'Confirmed',
            field: 'stageable_object.confirmed_qty',
            width: 110,
            cellRenderer: ({ value }) => (value || value >= 0 ? value : 'N/A')
          }
        ]
    },{
      headerName: 'Cost',
      field: 'stageable_object.cost',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
        headerName: 'Warehouse Paid',
        field: 'stageable_object.warehouse_paid',
        width: 140,
        cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Warehouse invoiced unit cost',
      field: 'stageable_object.warehouse_invoiced_unit_cost',
      width: 210,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
        headerName: 'Status',
        field: 'stageable_object.status',
        width: 80,
        cellRenderer: ({ value }) => (value ? value : 'N/A')
    },{
      headerName: 'Data type',
      field: 'stageable_object.datatype',
      width: 140,
      ellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Stage status',
      field: 'stageable_object.stage_status',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Created at',
      field: 'stageable_object.created_at',
      width: 170,
      sortable: true,
      cellRenderer: ({ value }) => (value ? value : 'N/A')
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getStagingInventory } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getStagingInventory();
  }

  onPageChange = (pageNumber) => {
    const { getStagingInventory,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getStagingInventory();
  }

  onSortChange = (params) => {
    const { setSortOptions, getStagingInventory } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getStagingInventory();
  }

  refreshGrid = () => {
    const { getStagingInventory } = this.props;
    getStagingInventory();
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

  selectStageableType = (stageableType) => {
    const { setStageableType, setPageNumber, getStagingInventory } = this.props;

    setStageableType(stageableType);
    setPageNumber(1);
    getStagingInventory();
  }

  selectUser = (userId) => {
    const { setUserFilter, setPageNumber, getStagingInventory } = this.props;

    setUserFilter({ id: userId });
    setPageNumber(1);
    getStagingInventory();
  }

  setKeywordFilter = _.debounce(({ target: { value: keyword }}) => {
    const { setKeywordFilter, setPageNumber, getStagingInventory } = this.props;

    setKeywordFilter({ keyword });
    setPageNumber(1);
    getStagingInventory();
  }, 500)

  render() {
    const { pagination, total, workOrders, fetching, users = [] } = this.props;
    const { pageNumber, pageSize } = pagination || {};

    const usersOptions = [];
    users.forEach(({ full_name, id }) => usersOptions.push(<Option key={id}>{full_name}</Option>));
    return (
      <div id='mainDivForStagingInventoriesApp' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Staging Inventory'
          extra={[
            <Select
              key='1'
              allowClear
              style={{ width: '200px' }}
              placeholder='Select stageable type'
              onChange={this.selectStageableType}>
              <Option value='PendingPo'>Pending PO</Option>
            </Select>,
            <Select
              key='2'
              showSearch
              allowClear
              style={{ width: '200px' }}
              placeholder='Select User'
              onChange={this.selectUser}>
              {usersOptions}
            </Select>,
            <Input
              key='3'
              onChange={(e) => {
                e.persist();
                this.setKeywordFilter(e);
              }}
              placeholder="Search by UPC/ASIN/SKU/Product name"
              style={{ width: '200px', marginLeft: '5px' }}
            />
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
              rowData={workOrders}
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
                total={total}
                onChange={this.onPageChange}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={this.refreshGrid} key='2' type='primary' icon='reload'></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    );
  }
}
const mapStateToProps = ({ stagingInventory }) => stagingInventory;

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
