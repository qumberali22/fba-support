import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, Switch, Form, DatePicker, Modal, Typography, Popconfirm, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { findKey } from 'lodash';
import { connect } from 'react-redux';
import * as actions from '../../actions/inboundFlow/inboundFlow';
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

  componentWillReceiveProps(nextProps) {
    const { newReceived } = nextProps;
    const { selectedNode } = this.state;
    const { form, clearNewReceived } = this.props;

    if (newReceived) {
      selectedNode.data = newReceived;
      this.gridApi.redrawRows({
        rowNodes: [selectedNode]
      });

      this.setState({ isModalOpen: false, selectedNode: '' });
      form.resetFields();
      clearNewReceived();
    }
  }

  state = {
    isModalOpen: false,
    selectedId: '',
    selectedNode: '',
    isLoseQty: false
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
      field: 'missing',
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
      width: 180,
      cellRendererFramework: ({ node, data }) => {
        const { complete, recreateSku } = this.props;
        const { pending_po } = data;
        return (
          <div>
            <Tooltip title='Receive'>
              <Button
                style={{ width: 35, marginRight: 5 }}
                onClick={() => this.handleModalOpen({ id: pending_po.id, node })}
                size='small'>
                <Icon type='inbox' />
              </Button>
            </Tooltip>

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

  handleModalOpen = ({ id, node }) => {
    this.setState({
      isModalOpen: true,
      selectedId: id,
      selectedNode: node
    });
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getReceivings } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getReceivings();
  }

  onPageChange = (pageNumber) => {
    const { getReceivings, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getReceivings();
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
  }, 500)

  selectUserFilter = (userId) => {
    const { setUserFilter, setPageNumber, getReceivings } = this.props;

    setUserFilter(Number(userId));
    setPageNumber(1);
    getReceivings();
  }

  validatePositiveQty = (rule, value, callback) => {
    if (value && value < 1) {
      callback('Quantity must be positive number.');
    } else {
      callback();
    }
  }

  handleReceivingSubmit = (e) => {
    e.preventDefault();
    
    const { form, submitReceiving, receiving } = this.props;
    const { selectedId } = this.state;
    const { pending_po } = receiving.find(({ pending_po }) => pending_po.id === selectedId) || {};

    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { boxQty, boxInQty, expiry } = values;
        submitReceiving({
          boxQty,
          boxInQty,
          expiry,
          id: pending_po.id
        });
      }
    });
  }

  fixQtyFormItems = (getFieldDecorator) => (
    <React.Fragment>
      <Form.Item label="How many Boxes?">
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
                placeholder="How many Boxes?"
                min='1'
              />
            )
        }
      </Form.Item>
      <Form.Item label="How many in a Boxe?">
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
                placeholder="How many in a Box?"
                min='1'
              />
            )
        }
      </Form.Item>
    </React.Fragment>
  );

  loseQtyFormItems = (getFieldDecorator) => (
    <Form.Item label="How many Quantity?">
      {
        getFieldDecorator('loseQty', {
          rules: [
            { required: true, message: 'Enter lose quantitiy' },
            { validator: this.validatePositiveQty }
          ]
        })
          (
            <Input
              type='number'
              placeholder="How many Quantity?"
              min='1'
            />
          )
      }
    </Form.Item>
  );

  receiveFormContent = () => {
    const { getFieldDecorator } = this.props.form;
    const { isLoseQty } = this.state;
    const formItemLayout = {
      labelCol: {
        xs: { span: 24 },
        sm: { span: 8 },
      },
      wrapperCol: {
        xs: { span: 24 },
        sm: { span: 16 },
      },
    };
    return (
      <Form
        { ...formItemLayout }
        layout="horizontal"
        onSubmit={this.handleReceivingSubmit}
      >
        {
          isLoseQty
            ? this.loseQtyFormItems(getFieldDecorator)
            : this.fixQtyFormItems(getFieldDecorator)
        }
        <Form.Item label="Date Expiry">
          {getFieldDecorator('expiry')(
            <DatePicker
              style={{ minWidth: '200px' }}
              format='LL'
              placeholder='Expired Date (optional)'
            />
          )}
        </Form.Item>
      </Form>
    )
  };

  modalTitle = (
    <div>
      <span>Receive</span>
      <span
        style={{
          marginLeft: '20px',
          fontSize: '12px'
        }}>
      </span>
      <Switch
        checkedChildren="Lose Box"
        unCheckedChildren='Complete Box'
        onChange={(isLoseQty) => this.setState({ isLoseQty })}
        style={{
          marginLeft: '5px',
          width: '113px'
        }}
      />
    </div>
  );

  render() {
    const { users, pagination, total, receiving, fetching } = this.props;
    const { isLoseQty, isModalOpen } = this.state;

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
              placeholder='Search by Company'
              onChange={this.selectUserFilter}>
            </Select>,
            <Select
              key='2'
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
              key='3'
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
              deltaRowDataMode={true}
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
                size='small'
                onShowSizeChange={this.onPageSizeChange}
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

        <Modal
          title={this.modalTitle}
          visible={isModalOpen}
          okText="Receive"
          onOk={this.handleReceivingSubmit}
          confirmLoading={fetching}
          onCancel={() => {
            const { form } = this.props;
            form.resetFields();
            this.setState({ isModalOpen: false });
          }}
        >
          {this.receiveFormContent()}
        </Modal>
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



