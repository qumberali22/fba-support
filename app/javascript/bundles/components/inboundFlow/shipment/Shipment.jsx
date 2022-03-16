import React from 'react';
import _, { round, findIndex } from 'lodash';

import { Spin, Tooltip, Tag, Typography, Popconfirm, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button, Checkbox } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { connect } from 'react-redux';

import * as actions from '../../../actions/inboundFlow/shipment';
import { getStagingInventory } from '../../../actions/stagingInventory';
import ViewItemsDrawer from './ViewItemsDrawer.jsx';
import Mix2DModel from './Mix2DLabelModal.jsx';
import LocationModal from './LocationModal.jsx';
import ChooseLocationModal from './ChooseLocationModal.jsx';

const { Option } = Select;

class Grid extends React.Component {
  componentDidMount() {
    const { getShipments, getUsers, setStatusFilter } = this.props;
    setStatusFilter({ status: 'WORKING' });
    getShipments();
    getUsers();
  }

  state = {
    selectedRow: {},
    defaultChecked: true,
    isLocationModalOpen: false,
    isChooseLocationModalOpen: false,
    selectedInboundShipmentId: ''
  }

  columnDefinitions = [{
    headerName: 'ID',
    field: 'shipment_id',
    width: 130,
    sortable: true,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Shipment Name',
    field: 'shipment_name',
    width: 150,
    sortable: true,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Status',
    field: 'status',
    width: 90,
    cellRendererFramework: ({ value }) => value ? <Tag color='red'>{value}</Tag> : 'N/A'
  }, {
    headerName: 'User',
    field: 'user_name',
    width: 150,
    sortable: true,
  }, {
    headerName: 'Destination',
    field: 'destination_fulfillment_center_id',
    width: 100,
    cellRendererFramework: ({ value }) => <a target='_blank' href={`https://www.google.com/search?q=${value}`}>{value}</a>,
  }, {
    headerName: `SKU's`,
    field: 'sku_count',
    width: 90
  }, {
    headerName: 'Total Weight',
    field: 'total_weight',
    width: 120,
    cellRenderer: ({ value }) => {
      if (value) {
        value = round(value, 2);
        value = value.toFixed(2);
        return `${value} lb`;
      }
      return 'N/A';
    }
  }, {
    headerName: 'Missing Weight Products',
    field: 'missing_weight_count',
    width: 180
  }, {
    headerName: 'Location',
    width: 120,
    cellRenderer: ({ data }) => {
      const { locations } = data || {};
      if (!locations || !locations.length) {
        return 'N/A';
      }

      let location = ''
      locations.forEach(({ location_number }, index) => {
        location += location_number;
        if (index !== locations.length - 1) location += ', ';
      });

      return location
    }
  }, {
    headerName: 'Actions',
    pinned: 'right',
    width: 170,
    cellRendererFramework: ({ data }) => {
      const { id, shipment_id: shipmentId, are_cases_required, disabled_for_user } = data;

      const showAttachLocation = () => {
        return (
          <Tooltip
            title='Attach Location'
            placement='topRight'>
            <Button
              disabled={disabled_for_user}
              style={{ width: 35, marginRight: 5 }}
              size='small'
              onClick={() => this.handleAttachLocation({ data })}>
              <Icon type='tags-o' />
            </Button>
          </Tooltip>
        );
      }

      return (
        <div>
          <Tooltip title='View Items'>
            <Button
              style={{ width: 35, marginRight: 5 }}
              onClick={() => this.handleOpenDrawer({ id, data })}
              size='small'>
              <Icon type='unordered-list' />
            </Button>
          </Tooltip>

          <Tooltip title='Transport Plan'>
            <Button
              disabled={disabled_for_user}
              style={{ width: 35, marginRight: 5 }}
              onClick={() => {
                const { origin } = window.location;
                window.open(`${origin}/inbound_shipments/${id}`)
              }}
              size='small'>
              <Icon type='link' />
            </Button>
          </Tooltip>

          <Tooltip title='Mix 2D Label'>
            <Button
              style={{ width: 35, marginRight: 5 }}
              disabled={are_cases_required || disabled_for_user}
              size='small'
              onClick={() => this.handleMix2DLabel({ shipmentId, data })}>
              <Icon type='barcode' />
            </Button>
          </Tooltip>

          {showAttachLocation()}
        </div>
      );
    }
  }
  ];

  handleAttachLocation = ({ data }) => {
    const { showLocations } = this.props;

    this.setState({
      isChooseLocationModalOpen: true,
      selectedRow: data
    });

    showLocations({ availableLocationsOnly: true });
  }

  handleCloseChooseShipmwntModal = () => {
    this.setState({ isChooseLocationModalOpen: false });
  }

  handleMix2DLabel = ({ shipmentId, data }) => {
    const { getLooseItemsByShipment, openMix2DModal, setShipmentFilterForMix2DLabel } = this.props;
    setShipmentFilterForMix2DLabel({ shipmentId });
    getLooseItemsByShipment();
    openMix2DModal();
    this.setState({ selectedRow: data });
  }

  handleOpenDrawer = ({ id, data }) => {
    const { getShipmentItems, openShipmentDrawer, setShipmentSelectedId } = this.props;

    getShipmentItems({ id });
    setShipmentSelectedId({ id });
    openShipmentDrawer();
    this.setState({ selectedRow: data })
  }

  handleDrawerClose = () => {
    this.setState({ isDrawerOpen: false });
  }

  handleLocationModalClose = () => {
    this.setState({ isLocationModalOpen: false });
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getShipments } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getShipments();
    this.setState({ selectedRow: '' });
  }

  onPageChange = (pageNumber) => {
    const { getShipments, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getShipments();
    this.setState({ selectedRow: '' });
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
    this.setState({ selectedRow: '' });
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

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getShipments } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getShipments();
    this.setState({ selectedRow: '' });
  }, 500)

  selectUserFilter = (userId) => {
    const { setUserFilter, setPageNumber, getShipments } = this.props;

    setUserFilter(Number(userId));
    setPageNumber(1);
    getShipments();
    this.setState({ selectedRow: '' });
  }

  validatePositiveQty = (rule, value, callback) => {
    if (value && value < 1) {
      callback('Qty must be positive');
    } else {
      callback();
    }
  }

  onRowSelect = () => {
    this.setState({
      selectedRow: this.gridApi.getSelectedRows()
    });
  }

  handleOpenLocstionOpen = () => {
    const { showLocations } = this.props;

    this.setState({ isLocationModalOpen: true });
    showLocations({ availableLocationsOnly: false });
  }

  handleStatusFilter = ({ target: { checked } }) => {
    const { setStatusFilter, getShipments } = this.props;
    this.setState({ defaultChecked: checked });
    setStatusFilter({ status: checked ? 'WORKING' : '' });
    getShipments();
  }

  setSmartKeywordFilter = _.debounce(({ target: { value } }) => {
    const { setFilter, setPageNumber, getShipments } = this.props;

    setFilter({
      field: 'smart_keyword',
      value,
      operator: 'contains'
    });
    setPageNumber(1);
    getShipments();
  }, 500)

  handleSync = () => {
    const { filters, current_user, syncShipments } = this.props;
    const isAdmin = current_user && (current_user.owner_worker || current_user.is_admin || current_user.is_affiliate_manager || current_user.worker_of_affiliate);

    if (isAdmin) {
      const { value } = filters.find(({ field }) => field == 'user_id') || {};
      syncShipments({ userId: value });
    }
    else {
      const { id } = current_user || {};
      syncShipments({ userId: id });
    }
  }

  render() {
    const { users = [], pagination, total, shipments, fetching, filters = [], current_user, sync } = this.props;
    const isAdmin = current_user && (current_user.owner_worker || current_user.is_admin || current_user.is_affiliate_manager || current_user.worker_of_affiliate);

    const { defaultChecked } = this.state;

    const filterIndex = findIndex(filters, { field: 'user_id' });
    const { value } = filters[filterIndex] || {};

    let keywordIndex = findIndex(filters, { field: 'keyword' });
    const { value: keyword } = filters[keywordIndex] || {};
    this.searchBox && (this.searchBox.state.value = keyword);

    keywordIndex = findIndex(filters, { field: 'smart_keyword' });
    const { value: smartkeyword } = filters[keywordIndex] || {};
    this.searchBox && (this.smartSearchBox.state.value = smartkeyword);

    const usersOptions = users.map(({ id, full_name, email }) => {
      full_name = ((full_name === '' || full_name === ' ') ? null : full_name);
      let label = email;
      if (full_name) label = `${full_name}${email}`;
      return (
        <Option key={id} value={id} label={label}>
          <div>{full_name}</div>
          <div className="selected-email" style={{ fontSize: "13px" }}>{email}</div>
        </Option>
      );
    });

    return (
      <div id='inbound-flow-shipment' style={{ height: '100%' }}>
        <PageHeader
          style={{ height: '85px' }}
          title='Shipments'
          title={
            <div>
              <div>Shipments</div>
              <Checkbox
                disabled={fetching}
                checked={defaultChecked}
                onChange={this.handleStatusFilter}
                style={{ marginTop: '10px' }}>
                Only Working
              </Checkbox>
            </div>
          }
          extra={
            <div style={{ marginRight: '-13px' }}>
              {
                isAdmin
                && (
                  <Select
                    value={value}
                    maxTagTextLength={10}
                    getPopupContainer={trigger => trigger.parentNode}
                    showSearch
                    allowClear
                    optionFilterProp='label'
                    style={{
                      width: '150px',
                      marginRight: '5px',
                      height: '30px'
                    }}
                    placeholder='Search by Users'
                    onChange={this.selectUserFilter}>
                    {usersOptions}
                  </Select>
                )
              }
              <Input
                ref={(ref) => this.searchBox = ref}
                onChange={(e) => {
                  e.persist();
                  this.setKeywordFilter(e);
                }}
                placeholder="Shipment ID"
                style={{ width: '150px', marginRight: '5px' }}
              />
              <Tooltip
                title='Show Locations'
                placement='topRight'>
                <Button
                  type='primary'
                  icon='inbox'
                  onClick={() => this.handleOpenLocstionOpen()}
                />
              </Tooltip>
              <div style={{ marginTop: '5px' }}>
                <div style={{ float: 'right' }}>
                  <Input
                    disabled={fetching}
                    suffix={
                      <Tooltip title="PO#/Order ID">
                        <Icon type="question-circle" />
                      </Tooltip>
                    }
                    onChange={(e) => {
                      e.persist();
                      this.setSmartKeywordFilter(e);
                    }}
                    placeholder="PO#/Order ID"
                    ref={(ref) => this.smartSearchBox = ref}
                    style={{ width: '200px' }}
                  />
                  <Tooltip
                    title={
                      (isAdmin && !value)
                        ? 'Select User'
                        : 'Sync Shipments'
                    }>
                    <Button
                      type='primary'
                      disabled={isAdmin && !value}
                      onClick={this.handleSync}
                      style={{ marginLeft: '5px' }}
                      icon={sync.fetching ? 'loading' : 'sync'}
                    />
                  </Tooltip>
                </div>
              </div>
            </div>
          }>
        </PageHeader>
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              rowSelection='single'
              onGridReady={this.gridReady}
              onSelectionChanged={this.onRowSelect}
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={shipments}
              rowHeight={30}
              enableCellTextSelection={true}
              // getRowNodeId={({ pending_po: { id } }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              defaultColDef={this.defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
            />
          </div>
        </Spin>
        <div
          style={{
            margin: '10px 10px 3px 10px',
            height: '23px',
            display: 'flex',
            flexDirection: 'row',
            float: 'right'
          }}>
          <div>
            <Pagination
              style={{ float: 'right', marginRight: '20px' }}
              disabled={fetching}
              current={pagination.pageNumber}
              defaultPageSize={pagination.pageSize}
              pageSizeOptions={['25', '50', '100']}
              size='small'
              onShowSizeChange={this.onPageSizeChange}
              total={total}
              onChange={this.onPageChange}
              showTotal={(total, [start, end]) => `${start}-${end} of ${total} items`}
            />
          </div>
          <div>
            <Button
              onClick={this.refreshGrid}
              key="2"
              type="primary"
              icon="reload">
            </Button>
          </div>
        </div>

        <ViewItemsDrawer
          {...this.props}
          {...this.state}
          handleDrawerClose={this.handleDrawerClose}
        />

        <Mix2DModel {...this.state} {...this.props} />

        <LocationModal
          {...this.props}
          {...this.state}
          onClose={this.handleLocationModalClose}
        />

        <ChooseLocationModal
          {...this.props}
          {...this.state}
          onClose={this.handleCloseChooseShipmwntModal}
        />
      </div>
    );
  }
}

const mapStateToProps = ({ shipment, current_user }) => ({
  ...shipment,
  current_user
});

const mapActionsToProps = {
  ...actions,
  getStagingInventory
}

export default connect(mapStateToProps, mapActionsToProps)(Grid);



