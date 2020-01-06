import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, DatePicker, Drawer, Modal, Typography, Switch, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { getRemovalInvoicePDF, downloadRemovalInvoice } from '../../actions/utils/generatePDF';

const { MonthPicker } = DatePicker;
const { Option } = Select;
const { confirm } = Modal;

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
    const { getStagingInventory } = this.props;
    getStagingInventory();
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
      headerName: 'Name',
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
      headerName: 'Status',
      field: 'status',
      width: 80,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'User',
      field: 'user_name',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Month',
      field: 'month',
      width: 150,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { month, year } = data;
        if (month && year) {
          return `${month}, ${year}`;
        }
        return 'N/A';
      }
    },{
      headerName: 'Approval Date',
      field: 'approval_date',
      width: 170,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('MMM DD, YYYY hh:mm:ss') : 'N/A')
    }, {
      headerName: 'Paid Date',
      field: 'paid_at',
      width: 170,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('MMM DD, YYYY hh:mm:ss') : 'N/A')
    }, {
      headerName: 'Created At',
      field: 'created_at',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Updated At',
      field: 'updated_at',
      sortable: true,
      width: 160,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },{
      headerName: 'Actions',
      width: 155,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data, node } = params;
        const { id, status, paid_at, approval_date, removal_box_invoices, name, user_name, created_at } = data;
        
        const showDownloadInvoiceButton = () => {
          return (
            <Tooltip title='Download invoice'>
              <Button
                style={{marginRight:5}}
                size='small'
                onClick={() => {
                  if (id){
                    this.handleDownloadInvoice(name, user_name, created_at, removal_box_invoices);
                  } else {
                    notification.error({
                      message: 'PREVIEW INVOICE',
                      description: 'InvoiceID does not exist !',
                      top: 60
                    });
                  }
                }}
                >
                <Icon type='download' />
              </Button>
            </Tooltip>
          );
        }
      
        const previewPDF = () => {
          const [pdfDoc, previewPDF] = getRemovalInvoicePDF({
            invoiceName: name,
            userName: user_name,
            createdAt: created_at,
            removalBoxInvoices: removal_box_invoices
          });
    
          this.setState({ previewPDF });
          this.pdfDoc = pdfDoc;
        }

        const viewInvoicePDF = () => {
          return (
            <Tooltip title='View invoice'>
              <Button
                style={{marginRight:5}}
                size='small'
                onClick={() => {
                    if (id){
                      previewPDF();
                      this.setState({
                        isDrawerVisible: true
                      })
                    } else {
                      notification.error({
                        message: 'DOWNLOAD INVOICE',
                        description: 'InvoiceID does not exist !',
                        top: 60
                      });
                    }
                  }}>
                <Icon type='file-text'/>
              </Button>
            </Tooltip>
          );
        }

        const showApproveOrUnApproveButton = () => {
          if (status === 'Closed' && (!approval_date)) {
            return (
              <Tooltip title='Approve Invoice'>
                <Button
                  style={{width:35}}
                  size='small'
                  onClick={() => this.showApproveConfirm(id,node)}>
                  <Icon type='check-circle'/>
                </Button>
              </Tooltip>
            )
          }
          if (status === 'Closed' && (!paid_at)){
            return (
              <Tooltip title='Unapprove Invoice'>
                <Button
                  style={{marginRight:5}}
                  size='small'
                  onClick={() => this.showUnApproveConfirm(id,node)}>
                  <Icon type="close-square" />
                </Button>
              </Tooltip>
            )
          }
        }

        const showChargeAmountButton = () => {
          if (approval_date && (!paid_at)) {
            return (
              <Tooltip title='Charge Amount'>
                <Button
                  size='small'
                  onClick={() => {
                    if (id){
                      const totalAmount = this.calculateTotalInvoiceBalance(removal_box_invoices);
                      if (totalAmount !== -1){
                        this.setState({
                          openModalForAmountCharge: true,
                          selectedRow: node,
                          totalBalanceToCharge: totalAmount
                        });
                      } else {
                        notification.error({
                          message: 'CHARGE INVOICE',
                          description: `Unable to calculate balance for invoiceID ${id} !`,
                          top: 60
                        });
                      }
                    } else {
                      notification.warning({
                        message: 'CHARGE INVOICE',
                        description: 'InvoiceID does not exist !',
                        top: 60
                      });
                    }
                  }}>
                  <Icon type='dollar' />
                </Button>
              </Tooltip>
            );
          }
          return null;
        }

        return (
          <div>
            {showDownloadInvoiceButton()}
            {viewInvoicePDF()}
            {showApproveOrUnApproveButton()}
            {showChargeAmountButton()}
          </div>
        );
      }
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getStagingInventory } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getStagingInventory();
  }

  onPageChange = (pageNumber) => {
    const { getStagingInventory,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getStagingInventory();
  }

  onSortChange = (params) => {
    const { setSortOptions, getStagingInventory } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getStagingInventory();
  }

  refreshGrid = () => {
    const { getStagingInventory } = this.props;
    getStagingInventory();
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

  render() {
    const { pagination, total_records, storageInvoices, fetching, users } = this.props;
    const { pageNumber, pageSize } = pagination || {};

    return (
      <div id='mainDivForStagingInventoriesApp' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Staging Inventory'
        />
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={storageInvoices}
              rowHeight={30}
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
                current={pageNumber}
                defaultPageSize={pageSize}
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
                <Button onClick={this.refreshGrid} key='2' type='primary' icon='reload'></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    );
  }
}

export default Grid;



