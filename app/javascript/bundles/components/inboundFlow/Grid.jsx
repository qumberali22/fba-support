import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, notification, Modal, Form, DatePicker, Typography, Dropdown, Menu, Popover, Switch, Pagination, Icon, PageHeader, Input, Row, Col, List, Select, Checkbox, Button, Table } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import datePicker from '../ag-grid/datePicker';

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

let nodeToBeUpdated;

class Grid extends React.Component {
  componentDidMount() {
    const { getReceivings, getUsers, setApprovalStatusFilter } = this.props;
    setApprovalStatusFilter(false);
    getReceivings().then(() => {
      getUsers();
    });
  }

  state = {
    invoiceStatus: 'All Invoices',
    openModalForAmountCharge: false,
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

  componentDidUpdate(prevProps) {
    const { fetching, invoices, updatedInvoice } = this.props;
    if (!fetching && this.gridApi) {
      if (invoices && invoices.length > 0) {
        if (nodeToBeUpdated && updatedInvoice && (!(isEmpty(updatedInvoice)))) {
          nodeToBeUpdated.data = updatedInvoice;
          this.gridApi.redrawRows({
            rowNodes: [nodeToBeUpdated]
          });

          nodeToBeUpdated = undefined;
          const { clearUpdatedRow } = this.props;
          clearUpdatedRow();
        }
      }
    }
  }

  updatePaidDate = (params) => {
    const newUpdatedDate = moment(params.newValue).format('LL');
    const oldDate = moment(params.oldValue).format('LL');
    if (newUpdatedDate !== oldDate) {
      const { data, colDef, node } = params;
      const { field } = colDef;
      const { id } = data;

      nodeToBeUpdated = node;
      const { updateInvoice } = this.props;
      updateInvoice(id, field, newUpdatedDate);
      return true;
    }

    return false;
  }

  openInvoiceEditor = (invoiceId) => {
    const win = window.open(`/react/invoices/${invoiceId}`);
    win.focus();
  }

  handleDownloadInvoice = (invoiceId) => {
    const { downloadInvoice } = this.props;

    downloadInvoice(invoiceId);
  }

  calculateTotalBalance = (selectedRow) => {
    const { data } = selectedRow;
    const { id } = data;
    if (id) {
      const { calculateTotalBalance } = this.props;
      calculateTotalBalance(id).then(() => {
        const { customerInvoices } = this.props;
        const { totalBalanceToCharge } = customerInvoices;
        if (totalBalanceToCharge !== -1) {
          this.setState({
            openModalForAmountCharge: true,
            selectedRow
          });
        }
      });
    } else {
      notification.warning({
        message: 'CALCULATE TOTAL BALANCE',
        description: 'Invoice ID does not exist',
        top: 65
      });
    }
  }

  showApproveConfirm = (invoiceId, node) => {
    if (invoiceId) {
      const { updateInvoice, getReceivings } = this.props;
      confirm({
        okText: 'Yes',
        cancelText: 'No',
        title: 'Are you sure you want to approve this invoice?',
        onOk() {
          nodeToBeUpdated = node;
          updateInvoice(invoiceId, 'approval_date', moment().format('LL')).then(() => {
            getReceivings();
            notification.success({
              message: 'Invoice Approval',
              description: 'Invoice approved successfully !',
              top: 65
            });
          });
        },
        onCancel() {
        },
      });
    } else {
      notification.warning({
        message: 'Invoice Approval',
        description: 'Invalid Invoice',
        top: 65
      });
    }
  }


  showUnApproveConfirm = (invoiceId, node) => {
    if (invoiceId) {
      const { updateInvoice, getReceivings } = this.props;
      confirm({
        okText: 'Yes',
        cancelText: 'No',
        title: 'Are you sure you want to unapprove this invoice?',
        onOk() {
          nodeToBeUpdated = node;
          updateInvoice(invoiceId, 'approval_date', null).then(() => {
            getReceivings();
            notification.success({
              message: 'Invoice UnApproval',
              description: 'Approved unapproved successfully !',
              top: 65
            });
          });
        },
        onCancel() {
        },
      });
    } else {
      notification.warning({
        message: 'Invoice Approval',
        description: 'Invalid Invoice',
        top: 65
      });
    }
  }

  columnDefinitions = [
    {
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
      headerName: 'Add Shipment',
      width: 150
    }, {
      headerName: 'Actions',
      pinned: 'right',
      width: 90
    }
  ];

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

  toggleInvoiceStatus = (isStatusForInvoiceWaiting) => {
    const { setApprovalStatusFilter, getReceivings } = this.props;

    if (isStatusForInvoiceWaiting) {
      this.setState({ invoiceStatus: 'Waiting for Approval' });
      setApprovalStatusFilter(true);
      getReceivings();
    } else {
      this.setState({ invoiceStatus: 'All Invoices' });
      setApprovalStatusFilter(false);
      getReceivings();
    }
  }

  confirmChargePayment = () => {
    const { customerInvoices, confirmPayment, updateInvoice } = this.props;
    const { totalBalanceToCharge } = customerInvoices;
    const { selectedRow } = this.state;

    const { data } = selectedRow;
    const { inbound_shipment, id } = data || {};
    const { user } = inbound_shipment || {};

    confirmPayment(totalBalanceToCharge, user.id).then(({ success }) => {
      if (success) {
        nodeToBeUpdated = selectedRow;
        updateInvoice(id, 'paid_date', moment().format('LL')).then(() => {
          this.closeModalForChargeAmount();
        });
      } else {
        this.closeModalForChargeAmount();
      }
    });
  }

  closeModalForChargeAmount = () => {
    this.setState({
      openModalForAmountCharge: false,
      selectedRow: {}
    });
    const { clearChargingAmount } = this.props;
    clearChargingAmount();
  }

  hasErrors = (fieldsError) => {
    return Object.keys(fieldsError).some(field => fieldsError[field]);
  }

  headerContent = () => {
    const { getFieldDecorator, getFieldsError, getFieldError, isFieldTouched } = this.props.form;
    const boxQtyError = isFieldTouched('boxQty') && getFieldError('boxQty');
    const boxInQtyError = isFieldTouched('boxInQty') && getFieldError('boxInQty');
    return (
      <Form layout="inline" onSubmit={this.handleSubmit}>
        <Form.Item validateStatus={boxQtyError ? 'error' : ''} help={boxQtyError || ''}>
          {getFieldDecorator('boxQty', {
            rules: [{ required: true, message: 'Please input your boxQty!' }],
          })(
            <Input
              prefix={<Icon type="inbox" style={{ color: 'rgba(0,0,0,.25)' }} />}
              placeholder="How many Boxes?"
            />,
          )}
        </Form.Item>
        <Form.Item validateStatus={boxInQtyError ? 'error' : ''} help={boxInQtyError || ''}>
          {getFieldDecorator('boxInQty', {
            rules: [{ required: true, message: 'Please input your boxInQty!' }],
          })(
            <Input
              prefix={<Icon type="lock" style={{ color: 'rgba(0,0,0,.25)' }} />}
              placeholder="How many in a Box?"
            />,
          )}
        </Form.Item>
        <Form.Item validateStatus={boxInQtyError ? 'error' : ''} help={boxInQtyError || ''}>
          {getFieldDecorator('expiry', {
            rules: [{ required: true, message: 'Please input your expiry!' }],
          })(
            <DatePicker
              placeholder='Expired Date'
            />
          )}
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" disabled={this.hasErrors(getFieldsError())}>
            Receive
          </Button>
        </Form.Item>
      </Form>
    )
  };

  render() {
    const { users, pagination, total_records, receiving, fetching, totalBalanceToCharge } = this.props;
    const { invoiceStatus, openModalForAmountCharge, selectedRow } = this.state;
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
      <div id='mainDivForCustomerInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '110px' }}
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
              placeholder="Search by Invoice/ShipmentID/Shipment Name"
              style={{ width: 330 }}
            />
          ]}
        >
          {this.headerContent()}
        </PageHeader>
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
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
        <Modal
          width='50%'
          title='Create Charge'
          visible={openModalForAmountCharge}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          onOk={this.confirmChargePayment}
          okText={fetching ? 'Charging' : 'Charge'}
          okButtonProps={fetching && { loading }}
          onCancel={this.closeModalForChargeAmount}
          cancelText='Close'>
          <div>
            <h4>{`You are about to charge the following invoice amount from user ${full_name}`}</h4>
            <p style={{ fontSize: '20px' }}><b>Invoice amount</b>{`: $${totalBalanceToCharge}`}</p>
          </div>
        </Modal>
      </div>
    );
  }
}

const wrappedGrid = Form.create({ name: 'horizontal_login' })(Grid);

export default wrappedGrid;



