import PropTypes from 'prop-types';
import React from 'react';
import _, { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, Input, Pagination, Icon, Checkbox, PageHeader, Row, Col, Select, Button, Tag, Popconfirm } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const { Option } = Select;
const { Group } = Input;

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
    const { getShipments, getUsers, getShipmentsStatus, setFBAFilter } = this.props;
    setFBAFilter(true);
    getShipments().then(() => {
      getUsers();
      getShipmentsStatus();
    });
  }

  state = {
    isEnabled: true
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
      headerName: 'ShipmentID',
      field: 'shipment_id',
      width: 140,
      cellRenderer: ({ data }) => `<a href='${window.location.origin}/inbound_shipments/${data.id}'>${data.shipment_id}</a>`
    }, {
      headerName: 'Status',
      field: 'shipment_status',
      width: 120,
      cellRendererFramework: ({ value }) => (
        <Tag color='magenta'>
          {value}
        </Tag>
      )
    }, {
      headerName: 'On Sales Support',
      field: 'created_on_fba',
      width: 150,
      cellRendererFramework: ({ value }) => {
        const icon = value ? 'check' : 'close'
        return (
          <div style={{ textAlign: 'center' }}>
            <Icon type={icon} />
          </div>
        );
      }
    }, {
      headerName: 'Customer',
      children: [
        {
          headerName: 'Name',
          field: 'user.full_name',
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
          field: 'user.email',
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
      headerName: 'Label Type',
      field: 'label_prep_type',
      width: 120,
      cellRendererFramework: ({ value }) => (
        <Tag color='purple'>
          {value}
        </Tag>
      )
    }, {
      headerName: 'Destination Id',
      field: 'destination_fulfillment_center_id',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'State/Province',
      field: 'state_or_province_code',
      width: 90
    }, {
      headerName: 'Postcode',
      field: 'postal_code',
      width: 100
    }, {
      headerName: 'City',
      field: 'city',
      width: 130
    }, {
      headerName: 'Estimate',
      field: 'partnered_estimate',
      width: 100,
      cellRenderer: ({ value }) => (value ? `$${round(value).toFixed(2)}` : 'N/A')
    }, {
      headerName: 'Date created',
      field: 'created_at',
      width: 120,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Actions',
      width: 120,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({
        data: {
          id,
          shipment_status: status
        }
      }) => {
        const { fetchingForExport } = this.props;
        return (
          <Group>
            <Popconfirm
              placement="left"
              disabled={status !== 'WORKING'}
              title="Do you want to delete this shipment?"
              onConfirm={() => this.handleDeleteShipment(id)}
              okText="Yes"
              cancelText="No"
            >
              <Tooltip title='Delete shipment'>
                <Button
                  style={{ width: 35, marginRight: 2 }}
                  size='small'
                  disabled={status !== 'WORKING'}
                >
                  <Icon type='delete' />
                </Button>
              </Tooltip>
            </Popconfirm>
            <Tooltip title="Export Expiration Date">
              <Button
                size="small"
                style={{ width: 35, marginLeft: 2 }}
                disabled={fetchingForExport}
                loading={fetchingForExport}
                onClick={() => this.handleExportForExpiryDates(id)}
              >
                <Icon type="file-excel" />
              </Button>
            </Tooltip>
          </Group>
        )
      }
    }
  ];

  handleDeleteShipment = (id) => {
    const { deleteShipment, getShipments } = this.props;
    deleteShipment(id)
      .then(() => getShipments());
  }

  handleExportForExpiryDates = (id) => {
    const { exportShipmentsForExpiryDates } = this.props;
    exportShipmentsForExpiryDates(id).then(({ payload: filePath }) => {
      if (filePath) {
        window.open(filePath, '_self');
      }
    });
  };

  handleFBAFilter = ({ target: { checked } }) => {
    const { setFBAFilter, setPageNumber, getShipments } = this.props;
    this.setState({
      isEnabled: checked
    });
    setFBAFilter(checked);
    setPageNumber(1);
    getShipments();
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getShipments } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getShipments();
  }

  onPageChange = (pageNumber) => {
    const { getShipments, setPageNumber } = this.props;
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

  selectStatusFilter = (status) => {
    const { setStatusFilter, setPageNumber, getShipments } = this.props;

    setStatusFilter(status);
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
    const { users = [], pagination, total, inboundShipments, fetching, fetchingForExport, statuses = [], is_admin: isAdmin } = this.props;
    const { isEnabled } = this.state;
    const usersList = users.map(({ id, full_name, email }) => {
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
    let statusOptions = [];
    statuses.forEach((status, index) => {
      if (index === 0) {
        statusOptions.push(
          <Option key='show_all' value='SHOW ALL'>SHOW ALL</Option>
        );
      }
      statusOptions.push(
        <Option key={index} value={status}>{status}</Option>
      );
    });
    const extras = [
      <Checkbox
        key='1'
        checked={isEnabled}
        style={{ marginRight: '5px' }}
        onChange={this.handleFBAFilter}>
        On Sales Support
      </Checkbox>,
      <Input key='3'
        onChange={(e) => {
          e.persist();
          this.setKeywordFilter(e);
        }}
        placeholder="Search by Shipment Name/ShipmentID/Name"
        style={{ width: 309, marginRight: 5 }}
      />,
      <Select
        defaultValue='SHOW ALL'
        key='4'
        maxTagTextLength={10}
        getPopupContainer={trigger => trigger.parentNode}
        showSearch
        optionFilterProp='children'
        style={{ width: '139px', marginRight: 5 }}
        placeholder='Shipment Status'
        onChange={this.selectStatusFilter}>
        {statusOptions}
      </Select>
    ];

    if (isAdmin) {
      extras.push(
        <Select
          key='5'
          showSearch
          getPopupContainer={trigger => trigger.parentNode}
          allowClear
          optionFilterProp="label"
          style={{ width: '200px', height: '30px' }}
          placeholder='Search by Users'
          onChange={this.selectUserFilter}>
          {usersList}
        </Select>
      );
    }

    return (
      <div id='mainDivForShipments' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Shipments'
          extra={extras}
        />
        <Spin tip='Loading...' spinning={fetching || fetchingForExport}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={inboundShipments}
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
