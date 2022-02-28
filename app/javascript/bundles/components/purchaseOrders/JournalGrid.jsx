import React, { Component } from 'react';
import { Col, Icon, Input, PageHeader, Pagination, Row, Spin, Tooltip, Select, Button, Modal, Form, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import _, { round, isEmpty } from 'lodash';
import { exportAsXlsx } from '../../actions/utils/export';
import { downloadAccountSummaryPDF } from '../../../utils/invoices/poInvoice';
import moment from 'moment';

const { Option } = Select;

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
    selectedUserId: '',
    selectedUserName: '',
    isImageConvertingToBase64: false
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


  formatAmount = (amount, default0 = false) => {
    let value = '';
    if (default0) {
      return '0';
    } else if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  setCreditAdjustment = () => {
    this.setState({ isModalOpen: true, })
  }

  editChargedAmount = (params) => {
    let isValueChanged = false;
    const { data, newValue, oldValue, node } = params;
    const { id } = data;
    if (newValue != oldValue) {
      if (newValue && !isNaN(newValue) && !isEmpty(newValue) && !(newValue.trim() === "")) {
        const quantity = Number(newValue);
        if (quantity >= 0) {
          const { updateChargedAmount } = this.props || {};
          isValueChanged = true;
          let nodeToBeUpdated = node;
          updateChargedAmount({ id, amount: newValue }).then(({ payload: { distro_history } = {} } = {}) => {
            nodeToBeUpdated.data = distro_history;
            this.gridApi.redrawRows({
              rowNodes: [nodeToBeUpdated]
            });
          });
          return isValueChanged;
        } else {
          notification.error({
            message: "Edit Charged Amount",
            description: 'Invalid Amount',
            top: 65,
          });
          isValueChanged = false;
          return isValueChanged;
        }
      }
    }
    return isValueChanged;
  };

  columnDefs = [
    {
      headerName: 'Date',
      field: 'action_time',
      width: 120,
      cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
    },
    {
      headerName: 'PO #',
      field: 'po_name',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'PO Amount',
      field: 'amount',
      width: 120,
      cellRenderer: ({ value, data }) => {
        const { action_type } = data || {};
        if (action_type == "charge") {
          return this.formatAmount(value)
        } else {
          return ''
        }
      }
    },
    {
      headerName: 'Payment',
      children: [
        {
          headerName: 'Credit Before',
          field: 'credit_before',
          width: 143,
          cellRenderer: ({ value, data }) => {
            const { action_time } = data || {}
            if (!moment(action_time).isBefore('2021-07-29T07:00:00.000Z')) {
              return value ? `$${value}` : this.formatAmount(value, true)
            } else {
              return '';
            }
          }
        },
        {
          headerName: 'Action',
          field: 'action_type',
          width: 180,
          cellRenderer: ({ value, data }) => {
            const { amount, reason } = data || {}
            if (value && value.includes('manual')) {
              return `Manual Adjustment: ${amount ? amount : ''}` + `${amount ? '$' : ''} ${reason ? ` - ${reason}` : ''}`
            } else if (value && value.includes('charge')) {
              return `Sales Confirmation: ${amount ? amount : ''}` + `${amount ? '$' : ''}`
            } else {
              return `Received: ${amount ? amount : ''}` + `${amount ? '$' : ''}`
            }
          }
        },
        {
          headerName: 'Charge',
          children: [
            {
              headerName: 'Amount',
              field: 'charge_by_qb',
              width: 120,
              editable: true,
              valueSetter: this.editChargedAmount,
              cellRendererFramework: ({ value, data }) => {
                const { action_time } = data || {};
                if (!moment(action_time).isBefore('2021-07-29T07:00:00.000Z')) {
                  return (
                    <div>
                      {this.formatAmount(value)}
                      <Icon type="edit" style={{ float: "right", fontSize: "16px", marginTop: "5px" }} />
                    </div>
                  );
                } else {
                  return (
                    <div>
                      <Icon type="edit" style={{ float: "right", fontSize: "16px", marginTop: "5px" }} />
                    </div>
                  )
                }
              }
            }, {
              headerName: 'Source',
              field: 'source',
              width: 120,
              cellRenderer: ({ value, data }) => {
                const { action_time } = data || {}
                if (!moment(action_time).isBefore('2021-07-29T07:00:00.000Z')) {
                  return value ? value : ''
                } else {
                  return ''
                }
              }
            },
            {
              headerName: 'Notes',
              field: 'note',
              width: 120,
              cellRenderer: ({ value, data }) => {
                const { action_time } = data || {};
                if (!moment(action_time).isBefore('2021-07-29T07:00:00.000Z')) {
                  return value ? value : '';
                } else {
                  return '';
                }
              }
            }
          ]
        },
        {
          headerName: 'Credit Changed',
          field: 'credit_used',
          width: 143,
          cellRenderer: ({ value, data }) => {
            const { action_time } = data || {};
            if (!moment(action_time).isBefore('2021-07-29T07:00:00.000Z')) {
              return value ? `$${value}` : this.formatAmount(value, true)
            } else {
              return ''
            }
          }
        },
        {
          headerName: 'Credit After',
          field: 'credit',
          width: 113,
          cellRenderer: ({ value, data }) => {
            const { action_time } = data || {};
            if (!moment(action_time).isBefore('2021-07-29T07:00:00.000Z')) {
              return value ? `$${value}` : this.formatAmount(value, true);
            } else {
              return ''
            }
          }
        }
      ]
    },
  ]


  onKeywordFilterChange = _.debounce(({ target: { value } }) => {
    const { applyFilter, getJournals, setPage } = this.props;
    applyFilter(value, 'po_code');
    setPage(1);
    getJournals();

  }, 500)

  defaultColDef = {
    resizable: true
  }

  selectUserFilter = (params) => {
    const { getJournals, setPage, applyFilter, users } = this.props
    applyFilter(params, 'user_id');
    setPage(1);
    getJournals();
    const selectedUser = users.find(({ id }) => id === params) || {};
    this.setState({ selectedUserName: selectedUser.full_name || '' });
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
      const { creditAdjusted, reasonForAdjustment, poCode } = values;
      amountAdjustment(creditAdjusted, reasonForAdjustment, poCode).then(() => {
        this.setState({ isModalOpen: false })
        getJournals();
      })
    });

  }

  handleExportAsXslx = () => {
    const { getJournals } = this.props;

    getJournals(true).then(({ payload }) => {
      const { payment_history } = payload || {};

      if (!payment_history || !payment_history.length) return;

      const columns = this.columnApi
        .getAllDisplayedColumns()
        .map(({ colDef }) => {
          if (colDef?.headerName === 'Amount' || colDef?.headerName === 'Notes' || colDef?.headerName === 'Source') {
            const newColDef = {
              ...colDef,
            }
            newColDef.headerName = 'QB ' + colDef.headerName
            return newColDef
          } else {
            return colDef
          }
        })

      exportAsXlsx({
        gridData: payment_history,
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

  convertImgToBase64 = (url, callback, outputFormat) => {
    return new Promise((resolve, reject) => {
      if (!url) {
        reject(url);
        return;
      }
      var canvas = document.createElement('canvas');
      var ctx = canvas.getContext('2d');
      var img = new Image;
      img.crossOrigin = 'Anonymous';
      img.onload = function () {
        canvas.height = img.height;
        canvas.width = img.width;
        ctx.drawImage(img, 0, 0);
        var dataURL = canvas.toDataURL(outputFormat || 'image/jpeg');
        callback.call(this, dataURL);
        // Clean up
        canvas = null;
        resolve(dataURL);
      };
      img.src = url;
    })
  }

  handleDownloadAccountSummary = () => {
    const { getJournals, distribution } = this.props || {};
    const { distribution_logo, distribution_name, distribution_address } = distribution || {};
    getJournals(true).then(({ payload }) => {
      const { payment_history } = payload || {};
      if (!payment_history || !payment_history.length) return;

      let img64;
      const distributionData = {
        distribution_logo: img64,
        distribution_name,
        distribution_address
      }
      this.setState({ isImageConvertingToBase64: true });
      this.convertImgToBase64(distribution_logo, (base_url) => { img64 = base_url }).then(() => {
        distributionData.distribution_logo = img64;
        this.setState({ isImageConvertingToBase64: false })
        downloadAccountSummaryPDF({ payment_history, user_name: this.state.selectedUserName, distributionData });
      }).catch((error) => {
        this.setState({ isImageConvertingToBase64: false })
        if (error) {
          notification.error({
            message: "View Account Summary PDF",
            description: 'Something went wrong !!',
            top: 65,
          });
          console.log({ error });
        }
        else {
          downloadAccountSummaryPDF({ payment_history, user_name: this.state.selectedUserName, distributionData });
        }
      })
    }).catch((err) => console.log({ err }));
  }

  render() {
    const { fetchJournals, pagination, total_records, pending_po_indices, users, form, payment_history, addingManualAdjustment, filters, updatingChargedAmount } = this.props || {};
    const { getFieldDecorator } = form;
    const { isModalOpen, selectedPendingId, isImageConvertingToBase64 } = this.state;

    return (
      <div id="journals" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title="Journals"
          extra={[
            <Tooltip title={!(filters.length && filters.find(({ field }) => field === 'user_id')) ? 'Please select User to enable this' : !payment_history.length && 'No Account Data Available'}>
              <Button type="primary" disabled={!(filters.length && filters.find(({ field }) => field === 'user_id')) || !payment_history.length} onClick={this.handleDownloadAccountSummary} style={{ marginRight: '5px' }}>
                <Icon type="download" /> Download Account Summary
              </Button>
            </Tooltip>,
            <Button type="primary" onClick={this.setCreditAdjustment} style={{ marginRight: '5px' }}>
              Add Manual Adjustment
            </Button>,
            <Select
              key='1'
              maxTagTextLength={10}
              showSearch
              getPopupContainer={trigger => trigger.parentNode}
              allowClear
              optionFilterProp='label'
              style={{ width: '200px', marginRight: '5px' }}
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
            <Spin tip={isImageConvertingToBase64 ? 'Downloading...' : "Loading...."} spinning={fetchJournals || isImageConvertingToBase64 || updatingChargedAmount}>
              <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  deltaRowDataMode={false}
                  animateRows={true}
                  defaultColDef={this.defaultColDef}
                  columnDefs={this.columnDefs}
                  // rowData={pending_po_indices || []}
                  rowData={payment_history || []}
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
          okButtonProps={{
            loading: addingManualAdjustment
          }}
          onCancel={() => this.setState({ isModalOpen: false, selectedPendingId: "" })}
          onOk={() => this.amountAdjustment(selectedPendingId)}
        >
          <div style={{ marginTop: '2rem' }}>
            <Form
              {...formItemLayout}
              layout="vertical"
              colon="false"
            >
              <Form.Item style={{ marginBottom: '1.5rem' }}>
                {getFieldDecorator('poCode', {
                  rules: [
                    { required: true, message: 'Please Enter a PO #' }
                  ]
                })(
                  <Input addonBefore="Po #" />
                )
                }
              </Form.Item>
              <Form.Item
                style={{ marginBottom: '1.5rem' }}
              >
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
      </div>
    )
  }
}

export default Form.create({ name: 'credit-adjustment-form' })(JournalGrid);
