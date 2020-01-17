import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, Form, DatePicker, Typography, Popconfirm, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { findKey } from 'lodash';
import { connect } from 'react-redux';
import * as actions from '../../actions/inboundFlow';
import generateFnskuLabels from '../../../utils/utils';
import { CONDITION_TYPE } from '../../../bundles/constants/products';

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
    const { getReceivings, getUsers } = this.props;
    getReceivings().then(() => {
      getUsers();
    });
  }

  state = {
    selectedRow: {}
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

  columnDefinitions = [{
    headerName: '',
    field: '',
    menuTabs: [],
    pinned: true,
    width: 40,
    checkboxSelection: true,
    sortable: false,
  }, {
    headerName: 'User',
    field: 'pending_po.vendoritem.seller_sku.user.full_name',
    width: 150,
    sortable: true,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Missing',
    field: 'pending_po.missing',
    width: 100,
    sortable: true,
  }, {
    headerName: 'PO#',
    field: 'pending_po.pending_po_index.po_name',
    width: 150,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Title',
    field: 'pending_po.vendoritem.title',
    width: 180,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Vendor',
    field: 'pending_po.vendoritem.vendor.name',
    width: 80,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Vendor SKU',
    field: 'pending_po.vendoritem.vendorsku',
    width: 150,
    sortable: true,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Dest',
    field: 'pending_po.vendoritem.seller_sku.inbound_destination',
    width: 100,
    sortable: true,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'FNSKU',
    field: 'pending_po.vendoritem.seller_sku.fnsku',
    width: 160,
    sortable: true
  }, {
    headerName: 'UPC',
    field: 'pending_po.vendoritem.upc',
    width: 160,
    sortable: true,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Received',
    field: 'pending_po.received_quantity',
    width: 100,
    sortable: true
  }, {
    headerName: 'Buy Qty',
    field: 'pending_po.order_quantity',
    width: 100,
    sortable: true
  }, {
    headerName: 'Confirmed Qty',
    field: 'pending_po.confirmed_qty',
    width: 100,
    sortable: true
  }, {
    headerName: 'Damage',
    field: 'pending_po.damaged_qty',
    width: 100,
    sortable: true
  }, {
    headerName: 'MisPack',
    field: 'pending_po.mispick_qty',
    width: 100,
    sortable: true
  }, {
    headerName: 'PC',
    field: 'pending_po.vendoritem.packcount',
    width: 60,
    sortable: true
  }, {
    headerName: 'Shipped Units',
    field: 'received_quantity_pack',
    width: 120,
    cellRenderer: ({ value }) => value === undefined ? 'N/A' : value
  }, {
    headerName: 'Shipment',
    width: 150
  }, {
    headerName: 'Prep Instruction',
    field: 'pending_po.vendoritem.seller_sku.prepinstruction',
    width: 150,
    cellRenderer: ({ value }) => value || 'N/A'
  }, {
    headerName: 'Actions',
    pinned: 'right',
    width: 140,
    cellRendererFramework: ({ data }) => {
      const { complete, recreateSku } = this.props;
      const { pending_po } = data;
      return (
        <div>
          <Tooltip title='Re-Create SKU'>
            <Button
              style={{ width: 35, marginRight: 5 }}
              onClick={() => recreateSku({ id: pending_po.id })}
              size='small'>
              <Icon type='rollback' />
            </Button>
          </Tooltip>

          <Popconfirm
            placement="left"
            title='Do you want to complete'
            onConfirm={() => complete({ id: pending_po.id })}
            okText="Yes"
            cancelText="No">
            <Tooltip title='Complete'>
              <Button
                style={{ width: 35, marginRight: 5 }}
                size='small'>
                <Icon type='check' />
              </Button>
            </Tooltip>
          </Popconfirm>

          <Tooltip title='Get Sticker'>
            <Button
              style={{ width: 35, marginRight: 5 }}
              size='small'
              onClick={() => this.handleGetSticker(pending_po.id)}>
              <Icon type='barcode' />
            </Button>
          </Tooltip>
        </div>
      );
    }
  }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getReceivings } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getReceivings();
    this.setState({ selectedRow: '' });
  }

  onPageChange = (pageNumber) => {
    const { getReceivings, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getReceivings();
    this.setState({ selectedRow: '' });
  }

  onSortChange = (params) => {
    const { setSortOptions, getReceivings } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getReceivings();
    this.setState({ selectedRow: '' });
  }

  refreshGrid = () => {
    const { getReceivings } = this.props;
    getReceivings();
  }

  handleGetSticker = (id) => {
    const { receiving } = this.props;
    const { pending_po } = receiving.find(({ pending_po }) => pending_po.id === id) || {};
    if (!pending_po) return;

    const conditationKey = findKey(CONDITION_TYPE, ({ value }) => value == pending_po.vendoritem.seller_sku.item_condition );
    const { label } = CONDITION_TYPE[conditationKey];

    generateFnskuLabels({
      fnsku: pending_po.vendoritem.seller_sku.fnsku,
      title: pending_po.vendoritem.title,
      condition: label,
      packageQuantity: 1,
      numberOfLabels: 1
    });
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
    const { setKeywordFilter, setPageNumber, getReceivings } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getReceivings();
    this.setState({ selectedRow: '' });
  }, 500)

  selectUserFilter = (userId) => {
    const { setUserFilter, setPageNumber, getReceivings } = this.props;

    setUserFilter(Number(userId));
    setPageNumber(1);
    getReceivings();
    this.setState({ selectedRow: '' });
  }

  validatePositiveQty = (rule, value, callback) => {
    if (value && value < 1) {
      callback('Qty must be positive');
    } else {
      callback();
    }
  }

  handleReceivingSubmit = (e) => {
    e.preventDefault();
    const { form, submitReceiving } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { boxQty, boxInQty, expiry } = values;
        const { selectedRow } = this.state;
        const row = selectedRow[0];
        submitReceiving({
          boxQty,
          boxInQty,
          expiry,
          id: row.pending_po.id
        });
      }
    });
  }

  headerContent = () => {
    const { getFieldDecorator } = this.props.form;
    const { selectedRow } = this.state;
    return (
      <Form
        layout="inline"
        onSubmit={this.handleReceivingSubmit}
      >
        <Form.Item>
          {
            getFieldDecorator('boxQty', {
              rules: [
                { required: true, message: 'Enter Box Qty' },
                { validator: this.validatePositiveQty }
              ]
            })
              (
                <Input
                  type='number'
                  style={{ width: '226px' }}
                  prefix={<Icon type="inbox" style={{ color: 'rgba(0,0,0,.25)' }} />}
                  placeholder="How many Boxes?"
                  min='1'
                />
              )
          }
        </Form.Item>
        <Form.Item>
          {
            getFieldDecorator('boxInQty', {
              rules: [
                { required: true, message: 'Enter Qty in a box' },
                { validator: this.validatePositiveQty }
              ]
            })
              (
                <Input
                  type='number'
                  style={{ width: '226px' }}
                  prefix={<Icon type="lock" style={{ color: 'rgba(0,0,0,.25)' }} />}
                  placeholder="How many in a Box?"
                  min='1'
                />
              )
          }
        </Form.Item>
        <Form.Item>
          {getFieldDecorator('expiry')(
            <DatePicker
              format='LL'
              placeholder='Expired Date (optional)'
              style={{ width: '200px' }}
            />
          )}
        </Form.Item>
        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            disabled={!selectedRow || !selectedRow.length}>
            Receive
          </Button>
        </Form.Item>
      </Form>
    )
  };

  onRowSelect = () => {
    this.setState({
      selectedRow: this.gridApi.getSelectedRows()
    });
  }

  render() {
    const { users, pagination, total, receiving, fetching } = this.props;
    const { selectedRow } = this.state;
    const { data } = selectedRow;
    const { inbound_shipment } = data || {};
    const { user } = inbound_shipment || {};
    const { full_name } = user || {};

    let usersList = [];
    if (users && users.length) {
      usersList = users.map(({ id, full_name }) => {
        let user_name;
        if (full_name) {
          user_name = full_name.trim();
        } else {
          user_name = 'N/A';
        }
        return <Option key={id}>{user_name ? user_name : 'N/A'}</Option>;
      });
    }
    return (
      <div id='mainDivForCustomerInvoices' style={{ height: '100%' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Receiving'
          extra={[
            <Select
              key='1'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '200px', marginRight: 10 }}
              placeholder='Search by Users'
              onChange={this.selectUserFilter}>
              {usersList && usersList}
            </Select>,
            <Input
              key='2'
              onChange={(e) => {
                e.persist();
                this.setKeywordFilter(e);
              }}
              placeholder="Search by UPC/ASIN/SKU/Product name"
              style={{ width: '330px' }}
            />
          ]}>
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
              rowData={receiving}
              rowHeight={30}
              getRowNodeId={({ pending_po: { id } }) => id}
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
                size='small'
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

const wrappedGrid = Form.create({ name: 'receivingForm' })(Grid);

const mapStateToProps = ({
  inboundFlow,
  current_user_role,
  current_user_id
}) => ({
  ...inboundFlow,
  current_user_role,
  current_user_id
});

export default connect(mapStateToProps, actions)(wrappedGrid);



