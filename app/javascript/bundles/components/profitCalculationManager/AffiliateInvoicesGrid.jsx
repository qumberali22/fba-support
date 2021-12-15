import PropTypes from 'prop-types';
import React from 'react';
import { round, find } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, DatePicker, Drawer, Modal, Typography, Switch, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button, notification, Popconfirm, message, Popover, Upload } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import axios from 'axios';

const { MonthPicker } = DatePicker;
const { Option } = Select;
const { Group } = Input;
message.config({ top: 60 });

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
  state = {
    exportMonth: moment().subtract(1, 'month').format('MMMM'),
    exportYear: moment().subtract(1, 'month').year(),
    invoice_type_arr: ['Amazon', 'Walmart'],
    fileList: [],
    uploadingLogo: false
  }
  componentDidMount() {
    const { getUsers, currentUser, setMonthFilter, setYearFilter, setAffiliateManagerId } = this.props;
    const { exportMonth, exportYear } = this.state;

    setMonthFilter(exportMonth);
    setYearFilter(exportYear);

    if (currentUser.isOwner) {
      getUsers(currentUser.isOwner).then(({ payload }) => {
        const { affiliate_managers } = payload;
        if (affiliate_managers.length) {
          const affiliate_manager_id = affiliate_managers[0].id
          this.onAffiliateManagerChange(affiliate_manager_id);
        }
      })
    } else {
      getUsers(currentUser.isOwner).then(({ payload }) => {
        const { users, affiliate_managers } = payload;
        if (users.length) {
          this.onUserDropDownChange(null);
        } else {
          this.onUserDropDownChange(null, true);
        }
        const [currentAffiliate] = affiliate_managers.length && affiliate_managers.filter((mngr) => mngr.name === currentUser.name);
        if (currentAffiliate) {
          setAffiliateManagerId(currentAffiliate.id);
        }
      });
    }
  }

  formatAmount = (amount) => {
    let value = '$0';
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
      headerName: 'Name',
      field: 'name',
      width: 200,
      cellRenderer: ({ value }) => value
    }, {
      headerName: 'Type',
      field: 'invoice_type',
      width: 100,
      cellRenderer: ({ value }) => value
    },
    {
      headerName: 'Sales',
      children: [
        {
          headerName: 'FBM',
          field: "sales_by_fbm",
          width: 120,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'FBA',
          field: "sales_by_fba",
          width: 120,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'Refund',
          field: "refund_sales",
          width: 120,
          cellRenderer: ({ value }) => this.formatAmount(value)
        }
      ],
    },
    {
      headerName: 'Cost',
      children: [
        {
          headerName: 'FBM',
          field: 'cost_by_fbm',
          width: 120,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'FBA',
          field: 'cost_by_fba',
          width: 120,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'Refund',
          field: "refund_cost",
          width: 120,
          cellRenderer: ({ value }) => this.formatAmount(value)
        }
      ]
    },
    {
      headerName: 'Profit with cost',
      children: [
        {
          headerName: 'FBM',
          field: 'profit_with_cost_by_fbm',
          width: 180,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'FBA',
          field: 'profit_with_cost_by_fba',
          width: 180,
          cellRenderer: ({ value }) => this.formatAmount(value)
        }
      ],
    }, {
      headerName: '30% Profit with cost',
      children: [
        {
          headerName: 'FBM',
          field: 'tirty_percent_profit_with_cost_by_fbm',
          width: 200,
          cellRenderer: ({ value }) => this.formatAmount(value)
        },
        {
          headerName: 'FBA',
          field: 'tirty_percent_profit_with_cost_by_fma',
          width: 200,
          cellRenderer: ({ value }) => this.formatAmount(value)
        }
      ]
    }, {
      headerName: 'Invoice Month',
      field: 'month',
      width: 140,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Invoice Year',
      field: 'year',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Created At',
      field: 'created_at',
      width: 160,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Updated At',
      field: 'updated_at',
      width: 160,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: "Actions",
      width: 230,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { pdf_url, csv_url } = params.data;

        return (
          <div style={{ display: 'flex' }}>
            <Group compact>
              <Tooltip placement='left' title='Download PDF'>
                <Button
                  key='pdf'
                  size='small'
                  icon='download'
                  href={pdf_url}
                  target='_blank'>
                  PDF
                </Button>
              </Tooltip>
              <Tooltip placement='left' title='Copy PDF URL to Clipboard'>
                <Button
                  style={{ marginRight: 5 }}
                  size='small'
                  icon='copy'
                  onClick={() => this.handleCopyToClipboard(pdf_url)}
                />
              </Tooltip>
            </Group>

            <Group compact>
              <Tooltip title='Download CSV' placement='left'>
                <Button
                  key='csv'
                  size='small'
                  icon='download'
                  href={csv_url}
                  target='_blank'>
                  CSV
                </Button>
              </Tooltip>
              <Tooltip placement='left' title='Copy CSV URL to Clipboard'>
                <Button
                  size='small'
                  icon='copy'
                  onClick={() => this.handleCopyToClipboard(csv_url)}
                />
              </Tooltip>
            </Group>
          </div>
        );
      },
    }
  ];

  handleCopyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
      .then(() => message.success(text))
      .catch((err) => message.error(err.message));
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getAffiliateInvoices, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;

    setPageNumber(1);
    setPageSize(pageSize);
    getAffiliateInvoices(selectedUser);
  }

  onPageChange = (pageNumber) => {
    const { getAffiliateInvoices, setPageNumber, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;

    setPageNumber(pageNumber);
    getAffiliateInvoices(selectedUser);
  }

  onSortChange = (params) => {
    const { setSortOptions, getAffiliateInvoices, selectedUser } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getAffiliateInvoices(selectedUser);
  }

  refreshGrid = () => {
    const { getAffiliateInvoices, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;
    getAffiliateInvoices(selectedUser);
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  onAffiliateManagerChange = (affiliate_manager_id) => {
    const { getUsers, setAffiliateManagerId, setPageNumber, setUserFilter } = this.props;
    setAffiliateManagerId(affiliate_manager_id);
    setPageNumber(1);
    getUsers().then(({ payload }) => {
      const { users } = payload;
      if (users.length) {
        setUserFilter();
        this.onUserDropDownChange(null);
      } else {
        this.onUserDropDownChange(null, true);
      }
    });
  }

  showAffiliateManagerDropdown = () => {
    const { affiliateInvoices, currentUser } = this.props;
    let { affiliate_managers, affiliate_manager_id, fetchingUsers } = affiliateInvoices;
    const { isOwner } = currentUser;

    affiliate_managers = affiliate_managers || [];

    const managerOptions = affiliate_managers.map(({ id, name, email }) => {
      name = ((name === '' || name === ' ') ? null : name);

      let label = email;
      if (name) label = `${name}${email}`;

      return (<Option label={label} key={id} value={id}>
        <div>{name}</div>
        <div style={{ fontSize: '13px' }}>{email}</div>
      </Option>);
    });

    if (isOwner) {
      return (
        <Tooltip key="1" title='Select Affiliate Manager:'>
          <Select
            showSearch
            optionFilterProp="label"
            getPopupContainer={trigger => trigger.parentNode}
            loading={fetchingUsers}
            key='affiliate_manager'
            style={{ width: '200px', marginRight: 5, height: '30px' }}
            placeholder='Select Affiliate Manager'
            onChange={this.onAffiliateManagerChange}
            value={affiliate_manager_id}
          >
            {managerOptions}
          </Select>
        </Tooltip>
      );
    }

    return null;
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getAffiliateInvoices, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;

    const keyword = event.target.value;
    setKeywordFilter(keyword);
    setPageNumber(1);
    getAffiliateInvoices(selectedUser);
  }, 500)

  onUserDropDownChange = (value, notify) => {
    const { setSelectedUser, getAffiliateInvoices, setPageNumber, setUserFilter } = this.props;
    setSelectedUser(value);
    setPageNumber(1);
    if (value) {
      setUserFilter(value);
      getAffiliateInvoices(value);
    } else {
      if (notify) {
        notification.warning({
          top: 65,
          message: 'GET SKUS',
          description: 'selected userID does not exist'
        });
      }
      setUserFilter();
      getAffiliateInvoices(null);
    }
  }

  onInvoiceDropDownChange = (value, notify) => {
    const { getAffiliateInvoices, setPageNumber, setInvoiceTypeFilter, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;
    setPageNumber(1);
    setInvoiceTypeFilter(value);
    getAffiliateInvoices(selectedUser);
  }

  changeInvoiceStatus = (invoiceStatus) => {
    const { setApprovalStatusFilter, getAffiliateInvoices, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;

    setApprovalStatusFilter(invoiceStatus);
    getAffiliateInvoices(selectedUser);
  }

  onMonthChange = (date) => {
    const { setMonthFilter, setYearFilter, setPageNumber, getAffiliateInvoices, affiliateInvoices } = this.props;
    const { selectedUser } = affiliateInvoices;
    if (date) {
      setMonthFilter(moment(date).format('MMMM'));
      setYearFilter(moment(date).year());
      this.setState({ exportMonth: moment(date).format('MMMM'), exportYear: moment(date).year() });
    } else {
      setMonthFilter(null);
      setYearFilter(null);
      this.setState({ exportMonth: null, exportYear: null });
    }
    setPageNumber(1);
    getAffiliateInvoices(selectedUser);
  }

  disabledDate = (current) => {
    // Can not select days before 2020 January 01
    return current && current < moment('2020-01-01');
  }

  canExportAll = (noOfInvoices) => {
    if (this.state.exportMonth && this.state.exportYear && noOfInvoices) {
      return false;
    }
    return true;
  }

  getExportAllToolTipTitle = (noOfInvoices) => {
    if (!noOfInvoices) {
      return 'No Invoices to Export';
    } else if (!this.state.exportMonth && !this.state.exportYear) {
      return 'Please Select Month';
    }
    return 'Export All Invoices';
  }

  uploadToS3 = ({ url, buffer, type }) => {
    return axios({
      method: 'PUT',
      url,
      data: buffer,
      headers: { 'Content-Type': type }
    }).catch((error) => console.log(error));
  };

  uploadLogoLink = ({ url }) => {
    const onlyImageName = url.split('?');
    return axios({
      method: 'PUT',
      url: `/api/v2/users/${this.props?.currentUser?.id}`,
      data: {
        user: { pdf_image_url: onlyImageName?.[0] }
      }
    }).catch((error) => console.log(error));
  };

  getPresignedURL = ({ name, content_type }) => {
    return axios({
      method: 'GET',
      url: '/api/v2/affiliates/presiged_url',
      params: {
        file_name: name,
        content_type
      }
    }).then(({ data }) => {
      const { url } = data || {};

      if (!url || !url.length) {
        throw new Error('Presigned URL not found');
      }
      return { presignedUrl: url };
    }).catch((error) => console.log(error));
  };

  handleFileObjectToBuffer = ({ file }) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsArrayBuffer(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    })
  }

  handleUploadLogo = ({ file }) => {
    const { name, type } = file || {};
    this.setState({ uploadingLogo: true })

    Promise.all([
      this.getPresignedURL({ name, content_type: type }),
      this.handleFileObjectToBuffer({ file })
    ]).then(([{ presignedUrl }, buffer]) => {
      this.uploadToS3({ url: presignedUrl, buffer, type }).then(() => this.uploadLogoLink({ url: presignedUrl })).then(() => this.setState({ uploadingLogo: false }))
    }).catch((error) => {
      this.setState({ uploadingLogo: false })
      notification.error({
        top: 65,
        message: 'UPLOAD LOGO FOR PDF',
        description: 'Something went wrong!'
      });
      console.log(error)
    });
  }

  render() {
    const { affiliateInvoices, regeneratePreviousMonthInvoices, setRegenerateInvoiceType, currentUser } = this.props;
    const { is_affiliate_manager } = currentUser || {};
    const { pagination, totalInvoices, invoices, fetching, users, selectedUser, fetchingUsers, affiliate_manager_id, regenertateInvoices, isRegenerateInvoice } = affiliateInvoices;
    const { fetching: loadingRegenerate } = regenertateInvoices || {};
    const { invoice_type_arr, fileList, uploadingLogo } = this.state;

    const userOptions = users && users.map(({ id, name, email }) => {
      name = ((name === '' || name === ' ') ? null : name);

      let label = email;
      if (name) label = `${name}${email}`;

      return (<Option label={label} key={id} value={id}>
        <div>{name}</div>
        <div style={{ fontSize: '13px' }}>{email}</div>
      </Option>);
    });

    const invoiceOptions = invoice_type_arr && invoice_type_arr.map((val, index) => {
      return (
        <Option key={index} value={val} label={val}>
          {val}
        </Option>
      );
    });

    return (
      <div id='mainDivForProfitCalculationManagerInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '86px' }}
          title='Invoices'
          extra={
            <Spin tip='Uploading...' spinning={uploadingLogo} >
              <div style={{ marginRight: '-13px' }}>
                {is_affiliate_manager &&
                  <Upload
                    listType='picture'
                    accept='image/*'
                    className="upload-list-inline"
                    fileList={fileList}
                    onChange={this.handleUploadLogo}
                    beforeUpload={() => (false)}
                    showUploadList={false}
                    maxCount={1}
                    multiple={false}
                  >
                    <Tooltip key='3' title='Upload Logo for PDF:'>
                      <Button style={{ marginRight: 5 }}>
                        <Icon type="upload" /> Upload Logo
                      </Button>
                    </Tooltip>
                  </Upload>
                }
                {this.showAffiliateManagerDropdown()}
                <Tooltip key='2' title='Select User:'>
                  <Select
                    loading={fetchingUsers}
                    placeholder="Select a User"
                    getPopupContainer={trigger => trigger.parentNode}
                    showSearch
                    optionFilterProp="label"
                    allowClear={true}
                    style={{ width: '200px', marginRight: 5 }}
                    defaultActiveFirstOption={false}
                    onChange={this.onUserDropDownChange}
                    value={selectedUser}>
                    {userOptions}
                  </Select>
                </Tooltip>
                <MonthPicker
                  key='4'
                  format='MMMM/YYYY'
                  defaultValue={moment().subtract(1, 'month')}
                  disabledDate={this.disabledDate}
                  onChange={this.onMonthChange}
                  style={{
                    width: 160,
                    marginRight: 5
                  }}
                  placeholder='Select month'
                />
                <Input key='5' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search" style={{ width: 200 }} />
                <Tooltip key='6' placement='top' title={this.getExportAllToolTipTitle(totalInvoices)}>
                  <Button
                    key='exportAll'
                    style={{ marginLeft: 5 }}
                    disabled={this.canExportAll(totalInvoices)}
                    icon='file-pdf'
                    href={`https://fba-skynets-csvs.s3.amazonaws.com/${this.state.exportMonth}_${this.state.exportYear}_manager_${affiliate_manager_id}_pdfs.zip`}>
                    Export All
                  </Button>
                </Tooltip>
                <div style={{ marginTop: '5px' }}>
                  <div style={{ float: 'right' }}>
                    <Tooltip key='2' title='Select Invoice Type'>
                      <Select
                        placeholder="Select Invoice Type ..."
                        getPopupContainer={trigger => trigger.parentNode}
                        showSearch
                        optionFilterProp="label"
                        allowClear
                        style={{ width: '200px', marginRight: 5 }}
                        onChange={this.onInvoiceDropDownChange}
                      >
                        {invoiceOptions}
                      </Select>
                    </Tooltip>

                    <Popover
                      placement="bottom"
                      trigger={isRegenerateInvoice ? "click" : ""}
                      content={
                        <Group>
                          <Popconfirm
                            title='Are you sure you want to regenerate ? It will take around 25 to 30 minutes.'
                            onConfirm={regeneratePreviousMonthInvoices}
                            placement='left'
                            okText='yes'
                            cancelText='No'
                            disabled={!isRegenerateInvoice}
                          >
                            <Button
                              style={{ marginRight: '0.2rem' }}
                              size="small"
                              type="primary"
                              onClick={() => setRegenerateInvoiceType('Amazon')}
                            >
                              Amazon
                            </Button>
                            <Button
                              size="small"
                              type="primary"
                              onClick={() => setRegenerateInvoiceType('Walmart')}
                            >
                              Walmart
                            </Button>
                          </Popconfirm>
                        </Group>
                      }>
                      <Button
                        disabled={!isRegenerateInvoice}
                        loading={loadingRegenerate}
                        type='primary'>
                        Regenerate Previous Month Invoices
                      </Button>
                    </Popover>
                  </div>
                </div>
              </div >
            </Spin>
          }
        />
        < Spin tip='Loading...' spinning={fetching} >
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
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
              onPaginationChanged={this.handlePaginationChange}
              onSelectionChanged={this.handleSelectionChange}
              defaultColDef={this.defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
            />
          </div>
        </Spin >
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
                total={totalInvoices}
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
      </div >
    );
  }
}

export default Grid;
