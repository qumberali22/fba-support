import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, notification, Modal, Input, Typography, Pagination, Icon, PageHeader, Row, Col, Select, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const { confirm } = Modal;
const { Option } = Select;
const { Text } = Typography;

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
    const { getShipments, getUsers} = this.props;
    getShipments().then(() => {
      getUsers();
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
      headerName: 'ShipmentID',
      field: 'name',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Created on FBA',
      field: 'bill_to',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Customer',
      children: [
        {
          headerName: 'Name',
          field: 'bill_to',
          width: 150,
          cellRenderer: ({ value }) => {
            if (value) {
              return value;
            }
            return 'N/A';
          }
        }, 
        {
          headerName: 'Email',
          field: 'bill_to',
          width: 150,
          cellRenderer: ({ value }) => {
            if (value) {
              return value;
            }
            return 'N/A';
          }
        }
      ]
    }, {
      headerName: 'Name',
      field: 'shipment_name',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Label Type',
      field: 'inbound_shipment.sku_count',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Destination Id',
      field: 'inbound_shipment.ship_qty',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'State/Province',
      field: 'ship_cost',
      width: 130,
      cellRenderer: ({ value }) => {
        return this.formatAmount(value);
      }
    }, {
      headerName: 'Postal code',
      field: 'created_at',
      width: 160,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'City',
      field: 'paid_date',
      width: 160,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },{
      headerName: 'Estimate',
      field: 'approval_date',
      width: 160,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },{
      headerName: 'Date created',
      field: 'approval_date',
      width: 160,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },
    {
      headerName: 'Shipment Status',
      field: 'approval_date',
      width: 160,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getShipments } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getShipments();
  }

  onPageChange = (pageNumber) => {
    const { getShipments,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getShipments();
  }

  onSortChange = (params) => {
    const { setSortOptions, getShipments } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getShipments();
  }

  refreshGrid = () => {
    const { getShipments } = this.props;
    getShipments();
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

  selectUserFilter = (userId) => {
    const { setUserFilter, setPageNumber, getShipments } = this.props;

    setUserFilter(Number(userId));
    setPageNumber(1);
    getShipments();
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getShipments } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getShipments();
  }, 500)

  render() {
    const { users, pagination, total, shipmentTransportPlans, fetching } = this.props;

    let usersList = [];
    if (users && users.length) {
      usersList = users.map(({id, full_name}) => {
        let user_name;
        if (full_name){
          user_name = full_name.trim();
        } else {
          user_name = 'N/A';
        }
        return <Option key={id}>{user_name ? user_name : 'N/A'}</Option>;
      });
    }
    return (
      <div id='mainDivForShipments' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Shipments'
          extra={[
            <Select
              key='1'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '200px' }}
              placeholder='Search by Users'
              onChange={this.selectUserFilter}>
              {usersList && usersList}
            </Select>,
            <Select
              key='2'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '150px', marginRight: 5 }}
              placeholder='Shipment Status'
              onChange={this.selectUserFilter}>
                <Option key={1}>ALL</Option>
                <Option key={2}>WORKING</Option>
                <Option key={3}>SHIPPED</Option>
                <Option key={4}>IN_TRANSIT</Option>
                <Option key={5}>DELIEVERED</Option>
                <Option key={6}>CHECKED_IN</Option>
                <Option key={7}>RECEIVING</Option>
                <Option key={8}>CANCELLED</Option>
                <Option key={9}>DELETED</Option>
                <Option key={10}>CLOSED</Option>
            </Select>,
            <Input key='3' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search" style={{ width: 250 }} />,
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
              rowData={shipmentTransportPlans}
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
                current={pagination.pageNumber}
                defaultPageSize={pagination.pageSize}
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



