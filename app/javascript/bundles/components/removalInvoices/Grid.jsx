import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, Drawer, Modal, Typography, Switch, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { getRemovalInvoicePDF } from '../../actions/utils/generatePDF';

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
class Grid extends React.Component {
  componentDidMount() {
    const { getRemovalInvoices } = this.props;
    getRemovalInvoices();
  }

  state = {
    previewPDF: '',
    isDrawerVisible: false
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

  componentWillReceiveProps(nextProps) {
    if (!nextProps.fetching) {
      const { invoice, invoiceItems, chargeList } = nextProps;

      if (invoice && invoice.id) {
        const [pdfDoc, previewPDF] = getRemovalInvoicePDF({
          invoice,
          invoiceItems,
          chargeList
        });
  
        this.setState({ previewPDF });
        this.pdfDoc = pdfDoc;
      }
    }
  }

  columnDefinitions = [
    {
      headerName: 'Name',
      field: 'name',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Status',
      field: 'status',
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
    },{
      headerName: 'Actions',
      width: 120,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;
        const { id, status } = data;
        const { getInvoice } = this.props;
        
        const showDownloadInvoiceButton = (id) => {
          return (
            <Tooltip title='Download invoice'>
              <Button
                style={{marginRight:5}}
                size='small'
                onClick={() => {
                  this.handleDownloadInvoice(id);
                }}
                >
                <Icon type='download' />
              </Button>
            </Tooltip>
          );
        }
      
        const showViewInvoicePDF = (id) => {
          return (
            <Tooltip title='View invoice'>
              <Button
                style={{width:35}}
                size='small'
                onClick={() => {
                    getInvoice(id).then(() => {
                      this.setState({isDrawerVisible: true})
                    });
                  }}>
                <Icon type='file-text'/>
              </Button>
            </Tooltip>
          );
        }

        const showApproveOrUnApproveButton = () => {
          if (!approval_date) {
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
          if (!paid_date){
            return (
              <Tooltip title='Unapprove Invoice'>
                <Button
                  style={{width:35,marginRight:5}}
                  size='small'
                  onClick={() => this.showUnApproveConfirm(id,node)}>
                  <Icon type="close-square" />
                </Button>
              </Tooltip>
            )
          }
        }

        return (
          <div style={{textAlign:'center'}}>
            {showDownloadInvoiceButton(id)}
            {showViewInvoicePDF(id)}
            {/* {showApproveOrUnApproveButton()} */}
          </div>
        );
      }
    }
  ];

  handleDownloadInvoice = (invoiceId) => {
    const { downloadInvoice } = this.props;

    downloadInvoice(invoiceId);
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getRemovalInvoices } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getRemovalInvoices();
  }

  onPageChange = (pageNumber) => {
    const { getRemovalInvoices,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getRemovalInvoices();
  }

  onSortChange = (params) => {
    const { setSortOptions, getRemovalInvoices } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getRemovalInvoices();
  }

  refreshGrid = () => {
    const { getRemovalInvoices } = this.props;
    getRemovalInvoices();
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

  clearLocalState = () => {
    const { clearInvoiceData } = this.props;
    clearInvoiceData();
    this.setState({
      previewPDF: '',
      isDrawerVisible: false
    });
  }

  viewDrawerForInvoiceView = () => {
    const { isDrawerVisible, previewPDF } = this.state;
    return (
      <div>
        <Drawer
          title='Invoice'
          width='50%'
          bodyStyle={{height:'calc(100% - 56px - 110px)'}}
          style={{marginTop:'55px'}}
          placement='right'
          closable={true}
          mask={false}
          onClose={this.clearLocalState}
          maskClosable={false}
          destroyOnClose={true}
          visible={isDrawerVisible}>
            <div style={{height:'100%'}}>
              <iframe src={ previewPDF } type='application/pdf' style={{
                  overflow: 'auto',
                  width: '100%',
                  height: '100%'
                }} internalinstanceid='30' >
              </iframe>              
            </div>
            <div
              style={{
                height: '110px',
                position: 'absolute',
                bottom: 0,
                width: '100%',
                borderTop: '1px solid #e8e8e8',
                padding: '10px 16px',
                textAlign: 'right',
                left: 0,
                background: '#fff',
                borderRadius: '0 0 4px 4px',
              }}>
              <Button
                style={{marginRight:'20px'}}
                type='primary'
                onClick={this.clearLocalState}>
                Close
              </Button>
            </div>
        </Drawer>
      </div>
    );
  }

  render() {
    const { pagination, total_records, removalInvoices, fetching } = this.props;
    return (
      <div id='mainDivForRemovalInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Removal Invoices'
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
              rowData={removalInvoices}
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
                <Button onClick={this.refreshGrid} key='2' type='primary' icon='reload'></Button>
              </div>
            </Col>
          </Row>
        </div>
        {this.viewDrawerForInvoiceView()}
      </div>
    );
  }
}

export default Grid;



