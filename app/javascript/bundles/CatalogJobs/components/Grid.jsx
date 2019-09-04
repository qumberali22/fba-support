import PropTypes from 'prop-types';
import React from 'react';
import { round, find } from 'lodash';
import moment from 'moment';
import { notification, Form, Spin, Upload, message, Pagination, Modal, Icon, PageHeader, InputNumber, Input, Row, Col, Select, Checkbox, Button, Table } from 'antd';
import ReactOnRails from 'react-on-rails';
import axios from 'axios';
import { AgGridReact } from 'ag-grid-react';
import { CONDITION_TYPE } from '../constants/products'
import customDropDownFilter from './ag-grid/customDropdownFilter';

const FormItem = Form.Item;
const { Option } = Select;
const { Dragger } = Upload;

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
    const { getProducts } = this.props;
    getProducts();
  }


  columnDefinitions = [
    {
      headerName: 'FileName',
      field: 'item_name',
      width: 300
    }, {
      headerName: 'Vendor',
      field: 'cost',
      width: 250
    }, {
      headerName: 'File State',
      field: 'item_name',
      width: 150
    }, {
      headerName: 'Output',
      field: 'asin',
      width: 120,
      cellRendererFramework: ({data}) => {
        return (
          <div>
            <Button type="primary" icon="cloud-download" size='small'>Download</Button>
          </div>
        );
      }
    }, {
      headerName: 'Created At',
      field: 'description',
      width: 200
    }, {
      headerName: 'Actions',
      field: 'actions',
      width: 150,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({ data }) => {
        return (
          <div>
            <Button style={{ marginRight:10, width:50 }} size='small'>
              <Icon type="download" />
            </Button>
            <Button style={{ width: 50 }} size='small'>
              <Icon type="delete" />
            </Button>
          </div>
        );
      }
    }
  ];


  onPageSizeChange = (current, pageSize) => {
    // const { setPageNumber, setPageSize, getProducts } = this.props;

    // setPageNumber(1);
    // setPageSize(pageSize);
    // getProducts();
  }

  onPageChange = (pageNumber) => {
    // const { setPageNumber, getProducts } = this.props;
    // setPageNumber(pageNumber);
    // getProducts();
  }

  onKeywordFilterChange = _.debounce(function (event) {
    // const { setKeywordFilter, setPageNumber, getProducts, getAggregateDataForProducts } = this.props;
    // const keyword = event.target.value;

    // setKeywordFilter(keyword);
    // setPageNumber(1);
    // getProducts();
    // getAggregateDataForProducts();
  }, 500)

  onSortChange = (params) => {
    // const { setSortOptions, getProducts } = this.props;
    // const sort = params.api.getSortModel();
    // let sortOptions = {};
    // if (sort.length > 0) {
    //   sort.forEach(({ colId, sort }) => {
    //     sortOptions[colId] = sort
    //   });
    // }

    // setSortOptions(sortOptions);
    // getProducts();
  }

  onFilterChange = (params) => {
    // const { setPageNumber, setGridFilters, getProducts, getAggregateDataForProducts, vendors } = this.props;
    // let filters = params.api.getFilterModel();
    // filters = Object.keys(filters).map((key) => {
    //   let { values } = filters[key];
    //   console.log(key)
    //   if (values.length !== 0) {
    //     if (key === 'days_of_sale') {
    //       values = Number(values.sale_days_filter);
    //     }
    //     if (key === 'vendors_1') {
    //       values = Number(values.vendors_filter);
    //       key = 'vendor_id'
    //     }
    //     return {
    //       field: key,
    //       operator: 'in',
    //       value: values
    //     }
    //   }
    // });
    // filters = filters.filter((filter) => {
    //   return filter && filter.value;
    // });
    // setGridFilters(filters);
    // setPageNumber(1);
    // getAggregateDataForProducts();
    // getProducts();
  }
  refreshGrid = () => {
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: true
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  sendDataForPo = () => {
    console.log('sendDataForPo called')
  }

  exportData = () => {
    console.log('exportData called')
  }

  fileUploadProps = {
    multiple: true,
    name: 'file',
    showUploadList:{
      showPreviewIcon: true,
      showRemoveIcon: true
    },
    action: 'https://www.mocky.io/v2/5cc8019d300000980a055e76',
    onChange(info) {
      message.config({ top: 60 });

      const { status } = info.file;
      if (status !== 'uploading') {
        console.log(info.file, info.fileList);
      }
      if (status === 'done') {
        message.success(`${info.file.name} file uploaded successfully.`);
      } else if (status === 'error') {
        message.error(`${info.file.name} file upload failed.`);
      }
    },
  };

  getFields() {
    const count = 10;
    const { getFieldDecorator } = this.props.form;
    const children = [];
    children.push(
      <Col style={{ textAlign: 'center' }} span={12} key={1}>
        <Form.Item label='UPC'>
          {getFieldDecorator(`field-`, {
            rules: [
              {
                required: true,
                message: 'Enter the correct UPC Column',
              },
            ],
          })(
            <Select style={{ width: 200, marginBottom: '-40px' }}>
              <Option value="lucy">Lucy</Option>
              <Option value="barb">John</Option>
              <Option value="john">Mica</Option>
            </Select>
          )}
        </Form.Item>
      </Col>,
      <Col style={{ textAlign: 'center' }} span={12} key={2}>
        <Form.Item label='Cost'>
          {getFieldDecorator(`field-`, {
            rules: [
              {
                required: true,
                message: 'Enter the correct Cost Column',
              },
            ],
          })(
            <Select style={{ width: 200 }}>
              <Option value="lucy">Lucy</Option>
              <Option value="barb">John</Option>
              <Option value="john">Mica</Option>
            </Select>
          )}
        </Form.Item>
      </Col>,
      <Col style={{ textAlign: 'center' }} span={12} key={3}>
        <Form.Item label='Case Quantity'>
          {getFieldDecorator(`field-`, {
            rules: [
              {
                required: true,
                message: 'Enter the correct Case Quantity Column',
              },
            ],
          })(
            <Select style={{ width: 200 }}>
              <Option value="lucy">Lucy</Option>
              <Option value="barb">John</Option>
              <Option value="john">Mica</Option>
            </Select>
          )}
        </Form.Item>
      </Col>,
      <Col style={{ textAlign: 'center' }} span={12} key={4}>
        <Form.Item label='SKU'>
          {getFieldDecorator(`field-`, {
            rules: [
              {
                required: true,
                message: 'Enter the correct SKU Column',
              },
            ],
          })(
          <Select style={{ width: 200 }}>
            <Option value="lucy">Lucy</Option>
            <Option value="barb">John</Option>
            <Option value="john">Mica</Option>
          </Select>
          )}
        </Form.Item>
      </Col>
    );
    return children;
  }

  render() {
    const { vendor_items, fetchingDataForPO, items, fetching, fetchingAggregateData, pagination, total, net_total, margin, aggregateData, vendors } = this.props;

    return (
      <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Catalog Jobs'
          extra={[
            <Button type='primary' icon='info-circle' style={{ marginRight:10 }} key='1'>Download CSV Template</Button>,
            <Input key='2' onChange={(e) => { e.persist(); this.onKeywordFilterChange(e); }} placeholder="Search" style={{ width: 310 }} />
          ]}
        />
        <div style={{ height: '400px', width:'100%', marginTop:10 }}>
          <div style={{ marginLeft:10 ,height:'60%', width:'40%',float:'left'}}>
            <Dragger {...this.fileUploadProps}>
              <p className="ant-upload-drag-icon">
                <Icon type="inbox" />
              </p>
              <p className="ant-upload-text">Drag CSV file to upload or click here</p>
              <p className="ant-upload-hint">
                Only CSV and Tab-Separated files are supported
              </p>
            </Dragger>
          </div>
          <div style={{ height: '90%', marginRight:70, width: '50%', float: 'right', border:'1px solid', borderRadius: 10 }}>
            <p style={{textAlign:'center', marginTop:10}}>Search by UPC enabled, Change to ASIN, ISBN or EAN</p>
            <h4 style={{ textAlign: 'center', marginBottom:10 }}>Select Parameters to finish uploading</h4>
            <Form className="ant-advanced-search-form">
              <Row gutter={24}>{this.getFields()}</Row>
              <Row>
                <Col span={24} style={{ textAlign: 'center' }}>
                  <Button disabled={true} size='large' style={{ width: '70%' }} type="primary" htmlType="submit">
                    Finish Uploading
                  </Button>
                </Col>
              </Row>
            </Form>
            {/* <Row gutter={16}>
              <Col style={{textAlign:'center'}} span={12}>
                <FormItem label='UPC' required>
                  <Select style={{ width: 200 }} defaultValue="lucy">
                    <Option value="lucy">Lucy</Option>
                  </Select>
                </FormItem>
              </Col>
              <Col style={{ textAlign: 'center' }} span={12}>
                <FormItem label='Cost' required>
                  <Select style={{ width: 200 }} defaultValue="lucy">
                    <Option value="lucy">Lucy</Option>
                  </Select>
                </FormItem>
              </Col>
              <Col style={{ textAlign: 'center' }} span={12}>
                <FormItem label='Case Quantity' required>
                  <Select style={{ width: 200 }} defaultValue="lucy">
                    <Option value="lucy">Lucy</Option>
                  </Select>
                </FormItem>
              </Col>
              <Col style={{ textAlign: 'center' }} span={12}>
                <FormItem label='SKU' required>
                  <Select style={{ width: 200 }} defaultValue="lucy">
                    <Option value="lucy">Lucy</Option>
                  </Select>
                </FormItem>
              </Col>
            </Row>
            <Row>
              <Col span={12} offset={6}>
                <Button disabled={true} style={{ width: '100%' }} type='primary' size='large'>Finish Uploading</Button>
              </Col>
            </Row> */}
          </div>
        </div>
        <div className='ag-theme-balham' style={{ height: 'calc(100% - 54px - 25px - 400px)', padding: '10px' }}>
          <AgGridReact
            reactNext={true}
            onGridReady={this.gridReady}
            rowSelection='multiple'
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={this.columnDefinitions}
            rowData={items}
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
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '25px' }}>
          <Row gutter={24}>
            <Col span={1}>
              <div>
                <Button key="1" style={{marginLeft:10}} type="primary">See Older Files</Button>
              </div>
            </Col>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={pagination.pageNumber}
                defaultPageSize={pagination.pageSize}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={this.onPageSizeChange}
                showQuickJumper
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
      </div>
    );
  }
}
const WrappedAdvancedSearchForm = Form.create({ name: 'advanced_search' })(Grid);
export default WrappedAdvancedSearchForm;



