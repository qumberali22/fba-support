import React, { Component } from 'react';
import { Col, Icon, Input, PageHeader, Pagination, Row, Spin, Tooltip, Select, Button, Modal, Form } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';
import { exportAsXlsx } from '../../actions/utils/export';
import PaymentHistory from './JournalsPyamentHistory';
import moment from 'moment';

const { Option } = Select;
const { Group } = Input;

const formItemLayout = {
  labelCol: {
    sm: { span: 24 }
  },
  wrapperCol: {
    sm: { span: 24 }
  }
};

class JournalGrid extends Component {


  state = {
    isModalOpen: false,
    selectedPendingId: "",
    openPaymentHistoryDrawer: false,
    selectedUserId: ''
  }

  componentDidMount() {
    const { getJournals, getUserList } = this.props;
    getJournals().then(() => {
      getUserList();
    });
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }


  setCreditAdjustment = (id) => {
    this.setState({ isModalOpen: true, selectedPendingId: id })

  }

  columnDefs = [
    {
      headerName: 'Client',
      field: 'username',
      width: 150,
      cellRendererFramework: ({ value }) => {
        if (value) {
          return <div>{value}</div>
        }
        return <div>N/A</div>
      }
    },
    {
      headerName: 'PO #',
      field: 'po_code',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Total Charged',
      children: [
        {
          headerName: 'Total',
          field: 'total_charged.amount',
          width: 100,
          cellRenderer: ({ value, data }) => this.formatAmount(value)

        },
        {
          headerName: 'By Card',
          children: [
            {
              headerName: 'Amount',
              field: 'total_charged.by_card.amount',
              width: 120,
              cellRenderer: ({ value }) => this.formatAmount(value)
            },
            {
              headerName: 'Source',
              field: 'total_charged.by_card.source',
              width: 120,
              cellRenderer: ({ value }) => value ? value : 'N/A'
            },
            {
              headerName: 'Notes',
              field: 'total_charged.by_card.note',
              width: 120,
              cellRenderer: ({ value }) => value ? value : 'N/A'
            }
          ],
        }, {
          headerName: 'Credit Used',
          field: 'total_charged.credit_used',
          width: 120,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        }
      ],
    },
    {
      headerName: 'Invoice Amount',
      field: 'warehouse_received_cost_in_units',
      width: 150,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Credit',
      field: 'credit',
      width: 150,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Manual Adjustment',
      children: [
        {
          headerName: 'Date',
          field: 'adjustment_date',
          width: 170,
          cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
        },
        {
          headerName: 'Amount',
          field: 'adjustment_amount',
          width: 130,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'Reason',
          field: 'adjustment_reason',
          width: 160,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
      ]
    },
    {
      headerName: 'Actions',
      pinned: 'right',
      width: 90,
      cellRendererFramework: ({ data }) => {
        const { id, adjustment_date } = data || {};
        return (
          <Group style={{ textAlign: 'center' }}>
            <Tooltip title="Add Manual Adjustment">
              <Button
                size="small"
                icon="credit-card"
                disabled={adjustment_date === null ? false : true}
                onClick={() => this.setCreditAdjustment(id)}
              />
            </Tooltip>
            <Tooltip title="Payment History">
              <Button
                size="small"
                icon="dollar"
                onClick={() => this.openPaymentHistoryDrawer(id, data)}
              />

            </Tooltip>
          </Group>
        )
      }
    }
  ]

  onKeywordFilterChange = _.debounce(({ target: { value } }) => {
    const { searchByKeyword, getJournals, setPage } = this.props;
    searchByKeyword(value);
    setPage(1);
    getJournals();

  }, 500)

  defaultColDef = {
    resizable: true
  }

  selectUserFilter = (params) => {
    const { setUserIdFilter, getJournals, setPage } = this.props
    setUserIdFilter(params);
    getJournals();
    setPage(1);
  }

  refreshGrid = () => {
    const { getJournals } = this.props;
    getJournals();
  }

  onPageSizeChange = (current, per_page) => {
    const { setPerPage, getJournals } = this.props
    setPerPage(per_page);
    getJournals()
  }

  onPageChange = (pageNumber) => {
    const { setPage, getJournals } = this.props;
    setPage(pageNumber);
    getJournals()
  }
  amountAdjustment = (id) => {
    const { amountAdjustment, form, getJournals } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (err) {
        return
      }
      const { creditAdjusted, reasonForAdjustment } = values;
      amountAdjustment(id, creditAdjusted, reasonForAdjustment).then(() => {
        this.setState({ isModalOpen: false })
        getJournals();
      })
    });

  }

  handleExportAsXslx = () => {
    const { getJournals } = this.props;

    getJournals(true).then(({ payload }) => {
      const { pending_po_indices } = payload || {};

      if (!pending_po_indices || !pending_po_indices.length) return;

      const columns = this.columnApi
        .getAllDisplayedColumns()
        .map(({ colDef }) => colDef)
        .filter(({ headerName }) => headerName && headerName !== 'Actions');

      exportAsXlsx({
        gridData: pending_po_indices,
        columns,
        sheetName: 'Distro_Journal',
        fileName: `Distro_Journal_${Date.now()}`,
      });
    });
  }
  isNumberValidator = (rule, value, callback) => {
    if (value && isNaN(value)) {
      callback('Please enter a number!');
    } else if (!value) {
      callback('Please enter a number!');
    }
    callback()
  }

  closePaymentHistoryDrawer = () => {
    this.setState({ openPaymentHistoryDrawer: false })
  }
  openPaymentHistoryDrawer = (id, data) => {
    const { user_id } = data || {};
    const { getPaymentHistory } = this.props;
    this.setState({ openPaymentHistoryDrawer: true, selectedPendingId: id, selectedUserId: user_id })
    getPaymentHistory(id)
  }

  render() {
    const { fetchJournals, pagination, total_records, pending_po_indices, users, form } = this.props || {};
    const { getFieldDecorator } = form;
    const { isModalOpen, selectedPendingId } = this.state;

    return (
      <div id="journals" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title="Journals"
          extra={[
            <Select
              key='1'
              maxTagTextLength={10}
              showSearch
              getPopupContainer={trigger => trigger.parentNode}
              allowClear
              optionFilterProp='label'
              style={{ width: '200px', marginRight: 10 }}
              placeholder='Search by Users'
              onChange={this.selectUserFilter}
            >
              {
                users && users.map((s, index) => {
                  return <Option key={s.id} value={s.id} label={`${s.full_name}${s.email}`}>
                    <div>
                      <div>
                        {s.full_name}
                      </div>
                      {s.email}
                    </div>
                  </Option>
                })
              }
            </Select>,
            <Input
              key='2'
              placeholder="Search"
              style={{ marginRight: '5px', width: '200px' }}
              onChange={(e) => {
                e.persist();
                this.onKeywordFilterChange(e);
              }}
              suffix={
                <Tooltip title="PO #">
                  <Icon type="question-circle" />
                </Tooltip>
              }
            />,
            <Tooltip title='Export as xlsx'>
              <Button
                style={{ marginLeft: '5px' }}
                type='primary'
                onClick={this.handleExportAsXslx}
                icon='export'
              />
            </Tooltip>
          ]}
        />

        <div style={{ height: 'calc(100% - 74px)' }}>
          <div style={{ height: '100%' }}>
            <Spin tip="Loading...." spinning={fetchJournals}>
              <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  deltaRowDataMode={false}
                  animateRows={true}
                  defaultColDef={this.defaultColDef}
                  columnDefs={this.columnDefs}
                  rowData={pending_po_indices || []}
                  rowHeight={30}
                  enableCellTextSelection={true}
                  getRowNodeId={({ po_code }) => po_code}
                  pagination={false}
                  suppressRowClickSelection={true}
                  suppressPaginationPanel={true}
                  suppressScrollOnNewData={true}
                />
              </div>
            </Spin>
          </div>
          <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  style={{ float: 'right' }}
                  current={pagination.page_num}
                  defaultPageSize={pagination.per_page ? pagination.per_page : 25}
                  pageSizeOptions={['25', '50', '100']}
                  showSizeChanger
                  onShowSizeChange={this.onPageSizeChange}
                  showQuickJumper
                  total={total_records}
                  onChange={this.onPageChange}
                  showTotal={(total_records, range) => `${range[0]}-${range[1]} of ${total_records} items`}
                />
              </Col>
              <Col span={1}>
                <Button key='2' onClick={this.refreshGrid} type='primary' icon='reload' ></Button>
              </Col>
            </Row>
          </div>
        </div>
        <Modal
          title="Add Manual Adjustment"
          visible={isModalOpen}
          closable={true}
          destroyOnClose={true}
          onCancel={() => this.setState({ isModalOpen: false, selectedPendingId: "" })}
          onOk={() => this.amountAdjustment(selectedPendingId)}
        >
          <div style={{ marginTop: '2rem' }}>
            <Form
              {...formItemLayout}
              layout="vertical"
              colon="false"
            >
              <Form.Item>
                {getFieldDecorator('creditAdjusted', {
                  rules: [
                    { required: true, message: "Please Enter valid amount" },
                    { validator: this.isNumberValidator, }
                  ]
                })(
                  <Input
                    addonBefore="Credit Amount"
                    style={{ width: '100%' }}
                  />
                )
                }
              </Form.Item>
              <Form.Item>
                {getFieldDecorator('reasonForAdjustment', {
                  rules: [
                    { required: true, message: 'Please enter the reason for Adjustment' }
                  ]
                })(
                  <Input
                    addonBefore="Reason"
                    style={{ width: '100%' }}
                  />
                )
                }
              </Form.Item>
            </Form>
          </div>
        </Modal>
        <PaymentHistory
          {...this.state}
          {...this.props}
          closePaymentHistoryDrawer={this.closePaymentHistoryDrawer}
        />
      </div>
    )
  }
}

export default Form.create({ name: 'credit-adjustment-form' })(JournalGrid);
