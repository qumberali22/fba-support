import PropTypes from 'prop-types';
import React from 'react';
import moment from 'moment';
import { round } from 'lodash';
import { AgGridReact } from 'ag-grid-react';
import { Drawer, Tag, Table, Input, Spin, Pagination, Button, Select, notification, DatePicker, Divider, Upload, message, Icon, Col, Row, Tooltip, Modal } from 'antd';
import pendingPoStatus from '../../../../constants/poStatuses';
import { downloadPurchaseOrderPDF } from '../../../../actions/utils/generatePDF';
import PendingItemsDrawer from './pendingPOitems/PendingItemsDrawer';

const { Option } = Select;
const { Group } = Input;
const { confirm } = Modal;

const defaultColDef = {
  singleClickEdit: true,
  resizable: true,
  sortable: false
}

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
    const { getPendingPurchaseOrders, getVendors } = this.props;
    getPendingPurchaseOrders();
    getVendors();
  }

  state = {
    pendingPoItem: {},
    showDrawerForPos: false,
    isPendingItemsDrawerOpen: false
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
  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getPendingPurchaseOrders } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getPendingPurchaseOrders();
  }

  onPageChange = (pageNumber) => {
    const { getPendingPurchaseOrders, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getPendingPurchaseOrders();
  }

  displayHeaderInfoForPendingPO = () => {
    return (
      <div style={{ height: '80px' }}>
        <h4>Step 3: Pending</h4>

        <p style={{ textAlign: 'center', marginTop: '20px' }}>
          This is the confirmed PO. Once you have clicked <b>Send </b> in previous table, it will show here.
        </p>
        <p style={{ textAlign: 'center', marginTop: '-12px' }}>
          Now your products can be processed within Inbound Page by
          sales.support warehouse or your own warehouse.
        </p>
        <Divider style={{ marginTop: '-12px', border: '1px solid' }} />
      </div>
    );
  }

  onDateChange = (date) => {
    const dateFilterValue = date ? moment(date).format('MM-DD-YYYY') : null;

    const { setDateFilter, setPageNumber, getPendingPurchaseOrders } = this.props;
    setDateFilter(dateFilterValue);
    setPageNumber(1);
    getPendingPurchaseOrders();
  }

  onKeywordFilterChange = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getPendingPurchaseOrders } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getPendingPurchaseOrders();
  }, 500)

  selectPoStatus = (status) => {
    const { setPoStatusFilter, setPageNumber, getPendingPurchaseOrders } = this.props;
    setPoStatusFilter(status);
    setPageNumber(1);
    getPendingPurchaseOrders();
  }

  selectVendorFilter = (vendorId) => {
    const { setVendorNameFilter, setPageNumber, getPendingPurchaseOrders } = this.props;
    setVendorNameFilter(Number(vendorId));
    setPageNumber(1);
    getPendingPurchaseOrders();
  }

  displayFiltersForPendingPO = () => {
    const { vendors, fetchingForVendors } = this.props;
    let vendorNamesList = [];

    const statuses = pendingPoStatus.map(({ key, value }) => {
      return <Option key={key}>{value}</Option>;
    });
    if (vendors && vendors.length) {
      vendorNamesList = vendors.map(({ id, name }) => {
        return <Option key={id}>{name}</Option>;
      });
    }
    return (
      <div style={{ height: '40px', float: 'right', marginTop: '20px' }}>
        <Select
          key='1'
          loading={fetchingForVendors}
          getPopupContainer={trigger => trigger.parentNode}
          allowClear
          showSearch
          optionFilterProp='children'
          style={{ width: '220px', marginRight: '5px' }}
          placeholder='Search by Vendors'
          onChange={this.selectVendorFilter}>
          {vendorNamesList && vendorNamesList}
        </Select>
        <Select
          key='2'
          showSearch
          allowClear
          getPopupContainer={trigger => trigger.parentNode}
          optionFilterProp='children'
          style={{ width: '150px', marginRight: '5px' }}
          placeholder='Select PO Status'
          onChange={this.selectPoStatus}>
          {statuses}
        </Select>
        <DatePicker format='LL' key='3' style={{ marginRight: '5px', width: '170px' }} onChange={this.onDateChange} />
        <Input
          suffix={
            <Tooltip title="PO #/Tracking #">
              <Icon type="question-circle" />
            </Tooltip>
          }
          key='4'
          onChange={(e) => { e.persist(); this.onKeywordFilterChange(e); }}
          placeholder='Search ...' style={{ width: '250px' }} />
      </div>
    );
  }

  renderGridContentForPendingPO = () => {
    return (
      <div style={{ height: '100%', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
        {this.displayHeaderInfoForPendingPO()}
        {this.displayFiltersForPendingPO()}
        {this.displayGridForPendingPO()}
        {/* {this.displayDrawerForPos()} */}
      </div>
    );
  }

  tableColumns = [
    {
      title: 'Total Units Buy',
      dataIndex: 'totalUnitBuy',
      key: 'totalUnitBuy',
    },
    {
      title: 'Item NO',
      dataIndex: 'vendorItemId',
      key: 'vendorItemId',
    },
    {
      title: 'ProductName',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Unit Cost',
      dataIndex: 'cost',
      key: 'cost'
    },
    {
      title: 'SubTotal',
      key: 'subTotal',
      dataIndex: 'subTotal',
    },
    {
      title: 'Case UPC',
      dataIndex: 'caseUpc',
      key: 'caseUpc'
    },
    {
      title: 'Total Case Buy',
      dataIndex: 'totalCaseBuy',
      key: 'totalCaseBuy',
    },
    {
      title: 'Item UPC',
      dataIndex: 'upc',
      key: 'upc'
    }
  ];

  handleDownloadPDF = (pendingPoItem) => {
    const { pending_pos, po_name, customer_code, po_code, vendor, ship_from, ship_to, company } = pendingPoItem;
    const { name, addressline1, addressline2 } = vendor || {};
    const { name: companyName, logo } = company || {};
    const { url: logoUrl } = logo || {};

    let base64Image = null;

    const sendToDownloadPOPDF = () => {
      const orderInformation = {
        name: po_name,
        customer_code,
        po_code,
        vendor: name,
        date: moment().format('LL'),
        shipFrom: ship_from,
        shipTo: ship_to,
        companyName: companyName || 'N/A',
        imageUrl: base64Image
      };

      downloadPurchaseOrderPDF({
        orderInformation,
        orderLineItems: pending_pos
      });
    }

    if (pending_pos && pending_pos.length) {
      const { getBase64Image } = this.props;

      if (logoUrl) {
        getBase64Image().then(({ payload }) => {
          ({ base64Image } = payload);

          sendToDownloadPOPDF();
        }).catch((error) => {
          notification.error({
            message: 'DOWNLOAD PURCHASE ORDER PDF',
            description: error.message,
            top: 65
          });
        });
      } else {
        sendToDownloadPOPDF();
      }
    } else {
      notification.warning({
        message: 'DOWNLOAD PURCHASE ORDER PDF',
        description: 'There are no pending pos for this order',
        top: 65
      });
    }
  }


  displayDrawerForPos = () => {
    const { fetching } = this.props;
    const { showDrawerForPos, pendingPoItem } = this.state;
    const { po_name: poName, pending_pos: pendingPos } = pendingPoItem;
    let tableData = pendingPos && pendingPos.map(({ order_quantity, case_quantity, vendoritem_id, vendoritem, cost, id }) => {
      const { vendortitle, upc } = vendoritem || {};
      return {
        key: id,
        cost: this.formatAmount(cost),
        vendorItemId: vendoritem_id,
        totalUnitBuy: order_quantity,
        title: vendortitle || 'N/A',
        caseUpc: 'N/A',
        subTotal: this.formatAmount(Number(cost) * Number(order_quantity)),
        totalCaseBuy: (order_quantity / (case_quantity || 1)),
        upc: upc || 'N/A'
      };
    });
    return (
      <div>
        <Drawer
          title={`Pending PO Items for ${poName}`}
          width='75%'
          style={{ marginTop: '55px' }}
          closable={true}
          onClose={this.clearLocalState}
          maskClosable={false}
          destroyOnClose={true}
          visible={showDrawerForPos}>
          <div style={{ height: '100%' }}>
            <Button onClick={this.handleDownloadPDF} loading={fetching} type='primary' style={{ marginBottom: '10px' }} icon='file-pdf'>Download Order PDF</Button>
            <div style={{ height: '80%', overflowY: 'auto' }}>
              <Table
                style={{ border: '2px solid' }}
                pagination={false}
                bordered
                size='small'
                dataSource={tableData}
                columns={this.tableColumns}
              />
            </div>
          </div>
        </Drawer>
      </div>
    );
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  setPoName = (params) => {
    const { data, newValue, oldValue, node } = params || {}
    const { id } = data || {}
    const { setPendingPoName } = this.props;
    nodeToBeUpdated = node;
    if (newValue !== oldValue) {
      const ref = this;

      confirm({
        okText: 'Yes',
        cancelText: 'No',
        title: 'Are you sure you want to rename this PO #?',
        onOk() {
          setPendingPoName(params.newValue, id).then(({ payload }) => {
            const { success, pending_po_index } = payload || {};
            if (success) {
              nodeToBeUpdated.data = pending_po_index;
              ref.gridApi.redrawRows({
                rowNodes: [nodeToBeUpdated]
              })
            } else {
              nodeToBeUpdated.data.po_code = oldValue;
              ref.gridApi.redrawRows({
                rowNodes: [nodeToBeUpdated]
              })
            }
          });
        },
        onCancel() {
          nodeToBeUpdated.data.po_code = oldValue;
          ref.gridApi.redrawRows({
            rowNodes: [nodeToBeUpdated]
          })
        },
      });

      data.po_code = newValue;
      return true;
    }
    return false;
  }

  columnDefinitions = [
    {
      headerName: 'Vendor',
      field: 'vendor.name',
      width: 170,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'PO #',
      field: 'po_code',
      width: 210,
      filter: false,
      editable: true,
      valueSetter: this.setPoName,
      cellRendererFramework: ({ value, data }) => {
        const { id, po_name } = data;

        const href = `/react/pending_po_indices/${id}`;
        value = (value || po_name || 'N/A');

        return (
          <div>
            <Icon type="edit" />
            <a style={{ marginleft: 3 }} target="_blank" href={href}> {value} </a>
          </div>
        );
      },
    }, {
      headerName: 'Date',
      field: 'created_at',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKU',
      field: 'sku_count',
      width: 80,
      cellRenderer: ({ value }) => {
        if (value || value >= 0) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Quantity',
      field: 'order_qty',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Cost',
      field: 'order_e_cost',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Status',
      field: 'pending_status',
      width: 100,
      cellRendererFramework: ({ value }) => {
        if (value) {
          return <div>
            <Tag
              color={
                value === 'Completed' ? '#23C220' :
                  value === 'Rep Payout' ? '#EA9604' :
                    value === 'Invoice' ? '#3033F7' :
                      value === 'Inbound' ? '#E53838' :
                        value === 'Payment' ? '#9A34EA' :
                          value === 'Confirmed' ? '#EF62DE' :
                            '#40A2FF'}>
              {value}
            </Tag>
          </div>;
        }
        return <div>N/A</div>;
      }
    }, {
      headerName: 'Tracking #',
      field: 'tracking_number',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Actions',
      width: 90,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { node } = params;
        const { data } = node;
        const { isGettingPendingPo } = data;
        return (
          <div style={{ textAlign: 'center' }}>
            <Group compact>
              <Tooltip title="Create Bulk Shipment">
                <Button
                  size='small'
                  icon={isGettingPendingPo ? 'loading' : 'car'}
                  onClick={() => this.handleOpenPOItemsDrawer({ node })}
                />
              </Tooltip>
              <Tooltip placement='left' title='Download Purchase Order PDF'>
                <Button
                  style={{ width: 35, marginRight: 5 }}
                  size='small'
                  onClick={() => this.handleDownloadPDF(data)}>
                  <Icon type='download' />
                </Button>
              </Tooltip>
            </Group>
          </div>
        );
      }
    }
  ];

  handleOpenPOItemsDrawer = ({ node }) => {
    const { data } = node;
    const { id } = data;
    const { getPoIndex, getLabelStatus } = this.props;

    node.data.isGettingPendingPo = true;
    this.gridApi.refreshCells({
      rowNodes: [node],
      force: true
    });

    getPoIndex({ poIndexId: id }).then(({ pendingPos }) => {

      node.data.isGettingPendingPo = false;
      this.gridApi.refreshCells({
        rowNodes: [node],
        force: true
      });

      if (!pendingPos || !pendingPos.length) return;

      this.setState({ isPendingItemsDrawerOpen: true });
      getLabelStatus({ poIndexId: id });
    });
  }

  handleClosePOItemsDrawer = () => {
    this.setState({ isPendingItemsDrawerOpen: false });
  }

  refreshGrid = () => {
    const { getVendors, getPendingPurchaseOrders } = this.props;
    getPendingPurchaseOrders();
    getVendors();
  }

  displayGridForPendingPO = () => {
    const { purchaseOrders, pagination, total_records, fetching } = this.props;
    return (
      <div style={{ marginTop: '60px', height: 'calc(100% - 10px - 80px - 40px)' }}>
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={purchaseOrders}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              onSelectionChanged={this.handleSelectionChange}
              defaultColDef={defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
            />
          </div>
        </Spin>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '36px' }}>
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
      </div>
    );
  }

  render() {
    return (
      <div id='mainDivForPendingPurchaseOrder' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <div style={{ height: '100%', paddingLeft: '20px', paddingRight: '20px' }}>
          {this.renderGridContentForPendingPO()}
        </div>
        <PendingItemsDrawer
          {...this.props}
          {...this.state}
          onClose={this.handleClosePOItemsDrawer}
        />
      </div>
    );
  }
}

export default Grid;



