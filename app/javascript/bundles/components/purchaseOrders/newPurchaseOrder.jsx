import PropTypes from 'prop-types';
import React from 'react';
import moment from 'moment';
import { round } from 'lodash';
import { AgGridReact } from 'ag-grid-react';
import { Tooltip, Tag, Form, Input, Spin, Pagination, Button, Select, PageHeader, DatePicker, Divider, Upload, message, Icon, Col, Row } from 'antd';

const { Option } = Select;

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
  componentDidMount(){
    const { getPendingPoIndices } = this.props;
    getPendingPoIndices();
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

  renderContentForUploadPO = () => {
    return (
      <div style={{ height: '100%', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
        {this.displayHeaderInfoForUploadPO()}
        {this.displayUploadFormForPO()}
      </div>
    );
  }

  displayHeaderInfoForUploadPO = () => {
    return (
      <div style={{ height: '125px', overflowY: 'auto' }}>
        <h4>Upload PO</h4>
        <p style={{textAlign: 'center'}}>
          Download Template Here. Paste your PO details into this sheet
          then upload it here. Choose your identity column such as asin.
          These choose the column which contains your asin. Please map out the
        </p>
        <p style={{ textAlign: 'center', marginTop: '-12px'}}>
          remaining header so the system contains the correct information.
        </p>
        <p style={{ textAlign: 'center', marginTop: '-12px'}}>
          <b>
              If you want to generate a new SKU, please leave the SellerSKU column blank,
              system will automatically create SKUs for those items!
          </b>
        </p>
        <Divider style={{ marginTop: '-12px', border: '1px solid' }}/>
      </div>
    );
  }

  renderUploadFormControls = () => {
    const uploadFileProps = {
      name: 'file',
      action: 'https://www.mocky.io/v2/5cc8019d300000980a055e76',
      headers: {
        authorization: 'authorization-text',
      },
      onChange(info) {
        if (info.file.status !== 'uploading') {
          console.log(info.file, info.fileList);
        }
        if (info.file.status === 'done') {
          message.config({ top: 60 });
          message.success(`${info.file.name} file uploaded successfully`);
        } else if (info.file.status === 'error') {
          message.config({ top: 60 });
          message.error(`${info.file.name} file upload failed.`);
        }
      },
    };
    return (
      <div>
        <div>
          <Upload {...uploadFileProps}>
            <Button>
              <Icon type='upload' /> Click to Upload Vendor File
            </Button>
          </Upload>
        </div>  
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <Form layout='inline'>
            <Row>
              <Col span={4}>
                <h5>Identity Type</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                  
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Identity Column</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                  
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>SellerSKU</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                  
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Buy Qty (in Singles)</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Packcount</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Unit Cost</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>
            </Row>
            <Row style={{ marginTop: '21px' }}>
              <Col span={4}>
                <h5>Vendor</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>
        
              <Col span={4}>
                <h5>Vendor SKU</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>
              
              <Col span={4}>
                <h5>Product Title</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>
          
              <Col span={4}>
                <h5>Min Price</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Max Price</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Company Name</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>
            </Row>
            <div style={{textAlign: 'center'}}>
              <Form.Item>
                <Button type="primary">Submit</Button>
              </Form.Item>
            </div>
          </Form>
        </div>
      </div>
    );
  }

  displayUploadFormForPO = () => {
    return (
      <div>
        {this.renderUploadFormControls()}
      </div>
    );
  }

  displayHeaderInfoForSimplePO = () => {
    return (
      <div style={{ height: '80px' }}>
        <h4>Purchase Order Review (This will not be visible to Warehouse for Prep & Pack)</h4>
        <p style={{textAlign: 'center', marginTop: '20px'}}>
          Once you finish your upload, click on the vendor name below to view your PO.
        </p>
        <p style={{ textAlign: 'center', marginTop: '-12px'}}>
          You can review here your PO before submitting to verify 
          BuyBox information has not changed. Once you verify all information, click <b>Send</b>
        </p>
        <Divider style={{ marginTop: '-12px', border: '1px solid' }}/>
      </div>
    );
  }

  displayHeaderInfoForPendingPO = () => {
    return (
      <div style={{ height: '80px' }}>
        <h4>Pending</h4>
        <p style={{textAlign: 'center', marginTop: '20px'}}>
          This is the confirmed PO. Once you have clicked <b>Send </b> in previous table, it will show here.
        </p>
        <p style={{ textAlign: 'center', marginTop: '-12px'}}>
          Now your products can be processed within Inbound Page by
          FBA.support warehouse or your own warehouse.
        </p>
        <Divider style={{ marginTop: '-12px', border: '1px solid' }}/>
      </div>
    );
  }

  displayFiltersForSimplePO = () => {
    return (
      <div style={{ height: '40px', float: 'right', marginTop: '20px' }}>
        <Select
          key='1'
          showSearch
          optionFilterProp='children'
          style={{ width: '200px', marginRight: '10px' }}
          placeholder='Select Vendors'
          onChange={this.selectVendorFilter}>
        </Select>
        <Input key='2' style={{width: '200px'}} placeholder='Search'></Input>
      </div>
    );
  }

  onChange = (date, dateString) => {
    console.log(date, dateString);
  }

  displayFiltersForPendingPO = () => {
    return (
      <div style={{ height: '40px', float: 'right', marginTop: '20px' }}>
        <Select
          key='1'
          showSearch
          optionFilterProp='children'
          style={{ width: '200px', marginRight: '10px' }}
          placeholder='Select Vendors'
          onChange={this.selectVendorFilter}>
        </Select>
        <Select
          key='2'
          showSearch
          optionFilterProp='children'
          style={{ width: '140px', marginRight: '10px' }}
          placeholder='Select Status'
          onChange={this.selectVendorFilter}>
        </Select>
        <DatePicker key='3' style={{ marginRight: '10px' }} onChange={this.onChange} />
        <Input key='4' style={{width: '200px'}} placeholder='Search'></Input>
      </div>
    );
  }

  renderGridContentForSimplePO = () => {
    return (
      <div style={{ height: '100%', marginTop: '15px', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
        {this.displayHeaderInfoForSimplePO()}
        {this.displayFiltersForSimplePO()}
        {this.displayGridForSimplePO()}
      </div>
    );
  }

  renderGridContentForPendingPO = () => {
    return (
      <div style={{ height: '100%', marginTop: '15px', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
        {this.displayHeaderInfoForPendingPO()}
        {this.displayFiltersForPendingPO()}
        {this.displayGridForPendingPO()}
      </div>
    );
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  columnDefinitions = [
    {
      headerName: 'PO',
      field: 'po_name',
      width: 210,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Created',
      field: 'created_at',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Customer',
      field: 'vendor.user.full_name',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Vendor',
      field: 'vendor.name',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SUPPLIER',
      field: 'vendor.warehouse_vendor.name',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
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
      headerName: 'ORDERS Qty',
      field: 'order_qty',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'CONFIRMED Qty',
      field: 'confirmed_qty',
      width: 135  ,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Received Qty',
      field: 'received_quantity',
      width: 115,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Total Shipped Qty',
      field: 'total_shipped_pack',
      width: 140,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Missing Qty',
      field: 'missing_quantity',
      width: 110,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'ORDERS E.COST',
      field: 'order_e_cost',
      width: 140,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'CONFIRMED E.COST',
      field: 'confiremd_e_cost',
      width: 158,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },{
      headerName: 'Actions',
      width: 90,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;
        return (
          <div style={{textAlign:'center'}}>
            <Tooltip placement='left' title='Download Purchase Order PDF'>
              <Button
                style={{ width:35,marginRight:5 }}
                size='small'
                onClick={() => {
                  this.handleDownloadPurchaseOrderPDF(data);
                }}
                >
                <Icon type='download' />
              </Button>
            </Tooltip>
          </div>
        );
      }
    }
  ];

  displayGridForPendingPO = () => {
    const { pendingPurchaseOrderIndices, pagination, total_records, fetching } = this.props;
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
              rowData={pendingPurchaseOrderIndices}
              rowHeight={30}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              onSelectionChanged={this.handleSelectionChange}
              defaultColDef={this.defaultColDef}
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

  displayGridForSimplePO = () => {
    const { pendingPurchaseOrderIndices, pagination, total_records, fetching } = this.props;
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
              rowData={pendingPurchaseOrderIndices}
              rowHeight={30}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              onSelectionChanged={this.handleSelectionChange}
              defaultColDef={this.defaultColDef}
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
      <div id='mainDivForNewPurchaseOrder' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Purchase Order'
        />
        <div style={{ height: 'calc(100% - 54px)', overflowY: 'scroll'}}>
          <div style={{ height: '400px', marginTop: '10px', paddingLeft: '20px', paddingRight: '20px'}}>
            {this.renderContentForUploadPO()}
          </div>
          <div style={{ height: '800px', marginTop: '10px', paddingLeft: '20px', paddingRight: '20px' }}>
            {this.renderGridContentForSimplePO()}
          </div>
          <div style={{ height: '800px', marginTop: '10px', paddingLeft: '20px', paddingRight: '20px' }}>
            {this.renderGridContentForPendingPO()}
          </div>
        </div>
      </div>
    );
  }
}

export default Grid;



