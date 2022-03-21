import React from 'react';
import _, { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, notification, Modal, Typography, Switch, Pagination, Icon, PageHeader, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker, Divider, Tag, Drawer } from 'antd';
import { AgGridReact } from 'ag-grid-react';

import ShipmentInovicesState from './Stats.jsx';
import AggregateStats from './Aggregated_Stats.jsx';
import { exportAsXlsx } from '../../actions/utils/export';

const { confirm } = Modal;
const { Option } = Select;
const { Text } = Typography;
const { RangePicker } = DatePicker;
const { TextArea } = Input;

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
    const { getCustomerInvoices, getUsers, setApprovalStatusFilter, fetchCityNames, getShipmentInvoiceStats } = this.props;
    setApprovalStatusFilter(false);
    getShipmentInvoiceStats();
    getCustomerInvoices().then(() => {
      fetchCityNames();
      getUsers();
    });
  }

  state = {
    invoiceStatus: 'All Invoices',
    selectedRow: {},
    openModalForAmountCharge: false,
    openDrawer: false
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
    const { customerInvoices } = this.props;
    const { fetching, invoices, updatedInvoice } = customerInvoices;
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
    const { downloadInvoice, getShipmentInvoiceSettingDetails, pdf_image_url, convertImgToBase64 } = this.props || {};
    getShipmentInvoiceSettingDetails().then(({ affiliate_address }) => {

      const { title, address_line_1, address_line_2, city, state_or_province, zipcode, country } = affiliate_address || {};
      let companyAddressObj = { address_line_1, address_line_2, city, state_or_province, zipcode, country };
      !affiliate_address && (companyAddressObj = null);

      let img64;
      convertImgToBase64(pdf_image_url, (base_url) => { img64 = base_url }).then(() => {
        downloadInvoice(invoiceId, { companyAddressObj, companyName: title, companyLogo: img64 });
      })
    });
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
    return new Promise((resolve, reject) => {
      if (invoiceId) {
        const { approveInvoice, getCustomerInvoices, getShipmentInvoiceSettingDetails, pdf_image_url, convertImgToBase64 } = this.props;
        confirm({
          okText: 'Yes',
          cancelText: 'No',
          title: 'Are you sure you want to approve this invoice?',
          onOk() {
            nodeToBeUpdated = node;
            getShipmentInvoiceSettingDetails().then(({ affiliate_address }) => {
              const { title, address_line_1, address_line_2, city, state_or_province, zipcode, country } = affiliate_address || {};
              let companyAddressObj = { address_line_1, address_line_2, city, state_or_province, zipcode, country };
              !affiliate_address && (companyAddressObj = null);

              let img64;
              convertImgToBase64(pdf_image_url, (base_url) => { img64 = base_url }).then(() => {
                approveInvoice(invoiceId, moment().format('LL'),
                  { companyAddressObj, companyName: title, companyLogo: img64 }).then(() => {
                    getCustomerInvoices().then(() => resolve(true));
                  });
              })
            });
          },
          onCancel() {
            reject(false);
          },
        });
      }
      else {
        notification.warning({
          message: 'Invoice Approval',
          description: 'Invalid Invoice',
          top: 65
        });
        reject(false);
      }
    })
  }

  showUnApproveConfirm = (invoiceId, node) => {
    return new Promise((resolve, reject) => {
      if (invoiceId) {
        const { unapproveInvoice, getCustomerInvoices } = this.props;
        confirm({
          okText: 'Yes',
          cancelText: 'No',
          title: 'Are you sure you want to unapprove this invoice?',
          onOk() {
            nodeToBeUpdated = node;
            unapproveInvoice(invoiceId).then(() => {
              getCustomerInvoices().then(() => resolve(true));
            });
          },
          onCancel() {
            reject(false);
          },
        });
      } else {
        notification.warning({
          message: 'Invoice Approval',
          description: 'Invalid Invoice',
          top: 65
        });
        reject(false);
      }
    })
  }

  selectDate = (updatedDate, shipment_id) => {
    const { setUpdatedDate, getCustomerInvoices, fetchCityNames, getUsers } = this.props;
    const date = moment(updatedDate).format('YYYY-MM-DD');
    setUpdatedDate(date, shipment_id).then(() => {
      getCustomerInvoices();
    })
  }

  textboxChangeHandler = (params) => {
    let canNotesChange = false;
    if (params.newValue !== params.oldValue) {
      const { updateInvoice, getCustomerInvoices } = this.props;
      const { id } = params.data;
      updateInvoice(id, 'notes', params.newValue);
      params.data.notes = params.newValue;
      canNotesChange = true;
    }
    return canNotesChange;
  }

  columnDefinitions = [
    {
      headerName: 'BOL Date',
      field: 'bol_date',
      width: 150,
      cellRendererFramework: ({ value, data }) => {
        const { id } = data;
        return (
          <DatePicker
            style={{ width: 120 }}
            size="small"
            allowClear={true}
            value={value ? moment(value, 'YYYY-MM-DD') : ""}
            defaultValue={value ? moment(value, 'YYYY-MM-DD') : ""}
            onChange={(value) => this.selectDate(value, id)}
          />
        )
      }
    },
    {
      headerName: 'Shipping Date',
      field: 'shipped_at',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return moment().format('LL HH:mm');
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Invoice',
      field: 'name',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Client Name',
      field: 'bill_to',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Declined',
      field: 'declined',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return 'Yes';
        }
        return 'No';
      }
    }, {
      headerName: 'Ship From Location',
      children: [{
        headerName: 'Name',
        field: 'inbound_shipment.name',
        width: 100
      }, {
        headerName: ' Address Line 1',
        field: 'inbound_shipment.address_line1',
        width: 100
      }, {
        headerName: 'City',
        field: 'inbound_shipment.city',
        width: 100
      }, {
        headerName: 'State',
        field: 'inbound_shipment.state_or_province_code',
        width: 80
      }, {
        headerName: 'Zip Code',
        field: 'inbound_shipment.postal_code',
        width: 100
      }
      ]
    }, {
      headerName: 'FBA Shipment',
      field: 'shipment_id',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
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
      headerName: 'SKUs',
      field: 'inbound_shipment.sku_count',
      width: 80,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Total Units',
      field: 'inbound_shipment.ship_qty',
      width: 105,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Total Boxes',
      field: 'total_boxes',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Total Invoice',
      field: 'total',
      width: 120,
      cellRenderer: ({ value }) => {
        return this.formatAmount(value);
      }
    },
    {
      headerName: 'Credit',
      field: 'discount',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Product Total',
      field: 'ship_cost',
      width: 150,
      cellRenderer: ({ value }) => {
        return this.formatAmount(value);
      }
    }, {
      headerName: 'Prep Total',
      field: 'prep_total',
      width: 150,
      cellRenderer: ({ value }) => {
        return this.formatAmount(value);
      }
    },
    {
      headerName: 'Pallet Cost',
      fiekd: 'pallet_cost',
      width: 150,
      cellRenderer: ({ value }) => (this.formatAmount(value))
    },
    {
      headerName: 'Tax',
      field: 'tax',
      width: 80,
      cellRenderer: ({ value }) => (this.formatAmount(value)) // ? value : 'N/A'
    },
    {
      headerName: 'Shipping Cost',
      field: 'shipping_handle_fee',
      width: 130,
      cellRenderer: ({ value }) => (this.formatAmount(value)) //? value : 'N/A'
    },
    {
      headerName: 'Credit Card Surcharge',
      field: 'credit_card_surcharge',
      width: 170,
      cellRenderer: ({ value }) => (this.formatAmount(value)) // ? value : 'N/A'
    },
    {
      headerName: 'Approval Date',
      field: 'approval_date',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },
    {
      headerName: 'Charge Date',
      field: 'paid_date',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },
    {
      headerName: 'Created At',
      field: 'created_at',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },
    {
      headerName: 'Notes',
      field: 'notes',
      width: 180,
      editable: true,
      valueSetter: this.textboxChangeHandler,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {value}
            <Icon type="edit" style={{ float: 'left', fontSize: '12px', marginTop: '5px', paddingRight: '4px' }} />
          </div>
        )
      }
    },
    {
      headerName: 'Actions',
      width: 220,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({ data, node }) => {
        const { approval_date, paid_date, inbound_shipment, payment_requested_at, archived, inbound_shipment_id } = data;
        const { user } = inbound_shipment;
        const { id } = data;

        const showApproveOrUnApproveButton = () => {
          if (!approval_date) {
            return (
              <Tooltip title='Approve Invoice'>
                <Button
                  style={{ width: 35 }}
                  size='small'
                  onClick={() => {
                    this.showApproveConfirm(id, node).then((res) => {
                      res && this.gridApi.refreshCells({ rowNodes: [node], force: true });
                    })
                  }}>
                  <Icon type='check-circle' />
                </Button>
              </Tooltip>
            )
          }
          if (!paid_date && !payment_requested_at) {
            return (
              <Tooltip title='Unapprove Invoice'>
                <Button
                  style={{ width: 35, marginRight: 5 }}
                  size='small'
                  onClick={() => {
                    this.showUnApproveConfirm(id, node).then((res) => {
                      res && this.gridApi.refreshCells({ rowNodes: [node], force: true });
                    })
                  }}>
                  <Icon type="close-square" />
                </Button>
              </Tooltip>
            )
          }
        }

        const showEditableButton = () => {
          if (!approval_date) {
            return (
              <Tooltip title='Edit invoice'>
                <Button
                  style={{ width: 35, marginRight: 5 }}
                  size='small'
                  onClick={() => {
                    this.openInvoiceEditor(id);
                  }}>
                  <Icon type='edit' />
                </Button>
              </Tooltip>
            );
          }
          return null;
        }

        const showChargeAmountButton = () => {
          if (approval_date && (!paid_date)) {
            if (payment_requested_at) {
              return (
                <Tooltip title='You already requested charge for this invoice.'>
                  <Button
                    style={{ width: 35 }}
                    size='small'
                    disabled>
                    <Icon type='dollar' />
                  </Button>
                </Tooltip>
              );
            }
            else {
              return (
                <Tooltip title='Charge Amount'>
                  <Button
                    style={{ width: 35 }}
                    size='small'
                    onClick={() => this.calculateTotalBalance(node)}>
                    <Icon type='dollar' />
                  </Button>
                </Tooltip>
              );
            }
          }
          return null;
        }

        return (
          <div>
            {(!approval_date && !paid_date && !payment_requested_at)
              && (
                <Tooltip title={archived ? 'Unarchive' : 'Archive'}>
                  <Button
                    style={{ width: 35, marginRight: 5 }}
                    size='small'
                    icon={archived ? 'unlock' : 'lock'}
                    onClick={() => this.handleAchive({ id, archived, node })}
                  />
                </Tooltip>
              )}

            <Tooltip title='Download invoice'>
              <Button
                style={{ width: 35, marginRight: 5 }}
                size='small'
                icon='download'
                onClick={() => this.handleDownloadInvoice(id)}
              />
            </Tooltip>
            {!archived && showEditableButton()}
            {!archived && showApproveOrUnApproveButton()}
            {!archived && showChargeAmountButton()}
            <Tooltip title='Transport Plan'>
              <Button
                style={{ width: 35, marginLeft: 5 }}
                onClick={() => {
                  const { origin } = window.location;
                  window.open(`${origin}/inbound_shipments/${inbound_shipment_id}`)
                }}
                size='small'>
                <Icon type='link' />
              </Button>
            </Tooltip>
          </div>
        );
      }
    }
  ];

  handleAchive = ({ id, archived, node }) => {
    const { updateInvoice, getCustomerInvoices } = this.props;
    updateInvoice(id, 'archived', !archived).then(() => {
      getCustomerInvoices().then(() => this.gridApi.refreshCells({ rowNodes: [node], force: true }));
    })
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getCustomerInvoices } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getCustomerInvoices();
  }

  onPageChange = (pageNumber) => {
    const { getCustomerInvoices, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getCustomerInvoices();
  }

  onSortChange = (params) => {
    const { setSortOptions, getCustomerInvoices } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getCustomerInvoices();
  }

  refreshGrid = () => {
    const { getCustomerInvoices } = this.props;
    getCustomerInvoices();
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
    const { setKeywordFilter, setPageNumber, getCustomerInvoices } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getCustomerInvoices();
  }, 500)

  selectUserFilter = (userId) => {
    const { setUserFilter, setPageNumber, getCustomerInvoices } = this.props;

    setUserFilter(Number(userId));
    setPageNumber(1);
    getCustomerInvoices();
  }

  selectCityFilter = (cityName) => {
    const { setCityFilter, setPageNumber, getCustomerInvoices } = this.props;
    setCityFilter(cityName);
    setPageNumber(1);
    getCustomerInvoices();
  }

  toggleInvoiceStatus = (isStatusForInvoiceWaiting) => {
    const { setApprovalStatusFilter, getCustomerInvoices } = this.props;

    if (isStatusForInvoiceWaiting) {
      this.setState({ invoiceStatus: 'Waiting for Approval' });
      setApprovalStatusFilter(true);
      getCustomerInvoices();
    } else {
      this.setState({ invoiceStatus: 'All Invoices' });
      setApprovalStatusFilter(false);
      getCustomerInvoices();
    }
  }

  confirmChargePayment = () => {
    const { customerInvoices, confirmPayment, getCustomerInvoices } = this.props;
    const { totalBalanceToCharge, current_default_source_bank } = customerInvoices;
    const { selectedRow } = this.state;

    const { data } = selectedRow;
    const { inbound_shipment, id } = data || {};
    const { user } = inbound_shipment || {};

    confirmPayment({
      amount: totalBalanceToCharge,
      userId: user.id,
      invoiceId: id,
      current_default_source_bank
    }).then(() => {
      this.closeModalForChargeAmount();
      getCustomerInvoices().then(() => this.gridApi.refreshCells({ rowNodes: [selectedRow], force: true }));
    });
  }
  showShipmentUsersDropdown = () => {
    const { customerInvoices } = this.props;
    const { users } = customerInvoices;
    let usersList = [];
    if (users && users.length) {
      usersList = users.map(({ id, full_name, email }) => {
        let user_name;
        if (full_name) {
          user_name = full_name.trim();
        } else {
          user_name = 'N/A';
        }
        let label = email;
        if (user_name) label = `${user_name}${email}`;
        return <Option label={label} key={id} value={id}><div>{user_name ? `${user_name} (${email})` : email}</div></Option>;
      });
    }
    return (
      <Select
        key='4'
        maxTagTextLength={10}
        getPopupContainer={trigger => trigger.parentNode}
        showSearch
        allowClear
        optionFilterProp="label"
        style={{ width: '200px', marginRight: 10 }}
        placeholder='Search by Users'
        onChange={this.selectUserFilter}>
        {usersList && usersList}
      </Select>
    );
  }

  closeModalForChargeAmount = () => {
    this.setState({
      openModalForAmountCharge: false,
      selectedRow: {}
    });

    const { clearChargingAmount } = this.props;
    clearChargingAmount();
  }

  handleRangeValue = (value, mode) => {
    const date = value.map((item) => moment(item).format('YYYY-MM-DD'));
    const { setRangeDate, getCustomerInvoices } = this.props;
    setRangeDate(date, mode);
    getCustomerInvoices();
  }

  handleExportButton = () => {
    const { getExcelRecord } = this.props;
    getExcelRecord().then((data) => {
      const { invoices } = data;
      if (!invoices || !invoices.length) return;

      const columns = this.columnApi
        .getAllDisplayedColumns()
        .map(({ colDef }) => colDef)
        .filter(({ headerName }) => headerName && headerName !== 'Actions');

      exportAsXlsx({
        gridData: invoices,
        columns,
        sheetName: 'Invoices',
        fileName: `Invoices_${Date.now()}`,
      })
    })
  }

  openDrawer = () => {
    this.setState({ openDrawer: true });
    const { getAggregatedColumns } = this.props;
    getAggregatedColumns();
  }
  closeDrawer = () => {
    this.setState({ openDrawer: false })
  }


  render() {
    const { customerInvoices, affiliateAccountSettings } = this.props;
    const { convertingImageToBase64 } = affiliateAccountSettings || {};
    const { pagination, total_records, invoices, fetching, totalBalanceToCharge, cities } = customerInvoices;
    const { invoiceStatus, selectedRow, openModalForAmountCharge } = this.state;
    const { data } = selectedRow;
    const { inbound_shipment } = data || {};
    const { user } = inbound_shipment || {};
    const { full_name, email } = user || {};
    let cityNamesList = [];
    let id = 0;
    if (cities && cities.length) {
      cityNamesList = cities.map((name) => {
        id = id + 1;
        return <Option key={id} value={name}>{name}</Option>;
      });
    }
    return (
      <div id='mainDivForCustomerInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '100px' }}
          title='Shipment Invoices'
          extra={[
            <Text key='1' strong style={{ marginRight: 10 }}>{invoiceStatus}</Text>,
            <Switch key='2' style={{ marginRight: 5 }} onChange={this.toggleInvoiceStatus} />,
            <Select
              key='3'
              showSearch
              optionFilterProp='children'
              getPopupContainer={trigger => trigger.parentNode}
              maxTagCount={1}
              maxTagTextLength={6}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '150px', marginRight: 10 }}
              placeholder='Search by City'
              onChange={this.selectCityFilter}>
              {cityNamesList && cityNamesList}
            </Select>,
            this.showShipmentUsersDropdown(),
            <Input
              suffix={
                <Tooltip title="Invoice/ShipmentID/Shipment Name">
                  <Icon type="question-circle" />
                </Tooltip>
              }
              key='5'
              onChange={(e) => { e.persist(); this.setKeywordFilter(e); }}
              placeholder="Search"
              style={{ width: 150 }}
            />,
            <Tooltip title="Export as xlsx">
              <Button
                style={{ marginRight: '3px' }}
                type="primary"
                icon="export"
                onClick={this.handleExportButton}
              />
            </Tooltip>,
            <div style={{ marginTop: '10px' }} key="6">
              <div style={{ float: 'right' }}>
                <RangePicker
                  style={{ marginRight: '3px', width: 300 }}
                  placeholder={["Shipment Creation Start Date", "End Date"]}
                  onChange={(val) => this.handleRangeValue(val, 'created_at')}
                  format={'YYYY MM DD'}
                />
                <RangePicker
                  style={{ marginRight: '3px', width: 300 }}
                  placeholder={["Shipped Start Date", "End Date"]}
                  onChange={(val) => this.handleRangeValue(val, 'shipped_date')}
                  format={'YYYY MM DD'}
                />
                <RangePicker
                  style={{ marginRight: '3px', width: 300 }}
                  placeholder={["Approval Start Date", "End Date"]}
                  onChange={(val) => this.handleRangeValue(val, 'approval_date')}
                  format={'YYYY MM DD'}
                />
              </div>
            </div>,
          ]}
        />
        <Spin tip='Loading...' spinning={fetching || convertingImageToBase64}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={true}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={invoices}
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
            <Col span={3}>
              <div style={{ marginLeft: '5px' }}>
                <Button key="3" type="primary" onClick={this.openDrawer}>Show Combined Stats</Button>
              </div>
            </Col>
            <Col span={20}>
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
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload" />
              </div>
            </Col>
          </Row>
        </div>
        <div style={{ height: '80px', marginTop: '14px' }}>
          <ShipmentInovicesState {...this.props} />
        </div>
        <Modal
          width='50%'
          title='Manually Charge Shipment Invoice:'
          visible={openModalForAmountCharge}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          onOk={this.confirmChargePayment}
          okText={fetching ? 'Charging' : 'Charge'}
          okButtonProps={fetching && { disabled: true, loading: true }}
          onCancel={this.closeModalForChargeAmount}
          cancelText='Close'>
          <div>
            <p> <strong> User: </strong> {full_name || 'N/A'}</p>
            <p> <strong> Email: </strong> {email}</p>
            <Divider />
            <p> <strong> Amount to be Charged: </strong> ${totalBalanceToCharge}</p>
          </div>
        </Modal>
        <Drawer
          title="Aggregated Records"
          placement="bottom"
          closable={true}
          onClose={this.closeDrawer}
          visible={this.state.openDrawer}
          key="Drawer"
        >
          <AggregateStats {...this.props} />
        </Drawer>
      </div>
    );
  }
}

export default Grid;
