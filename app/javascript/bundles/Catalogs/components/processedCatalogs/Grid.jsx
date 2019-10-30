import PropTypes from 'prop-types';
import React from 'react';
import { round, find, isEmpty } from 'lodash';
import moment from 'moment';
import { notification, Spin, Pagination, Progress, Modal, Icon, PageHeader, InputNumber, Input, Row, Col, Select, Checkbox, Button, Table } from 'antd';
import ReactOnRails from 'react-on-rails';
import axios from 'axios';
import { AgGridReact } from 'ag-grid-react';
import customDropDownFilter from './ag-grid/customDropdownFilter';
import Catalog from '../../components/processedMainCatalogs/Grid'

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
    const queryString = location.search;
    const fileId = queryString.split('=')[1];
    this.setState({fileId});

    const { getItemsForVendor } = this.props;
    getItemsForVendor(fileId);
  }

  state = {
    fileId: -1    
  }

  renderProcessingCatalogs = () => {
    const { fileId } = this.state;
    this.props.history.push({
      pathname: '/react/catalogs/processing',
      search: `?id=${fileId}`
    });
  }

  renderFailureCatalogs = () => {
    const { fileId } = this.state;
    this.props.history.push({
      pathname: '/react/catalogs/errors',
      search: `?id=${fileId}`
    });
  }

  renderProcessedCatalogs = () => {
    const { fileId } = this.state;
    this.props.history.push({
      pathname: '/react/catalogs/processed',
      search: `?id=${fileId}`
    });
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getItemsForVendor } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);

    const { fileId } = this.state;
    getItemsForVendor(fileId);
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber, getItemsForVendor } = this.props;
    setPageNumber(pageNumber);

    const { fileId } = this.state;
    getItemsForVendor(fileId);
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
    const { setSortOptions, getItemsForVendor } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    const { fileId } = this.state;

    setSortOptions(sortOptions);
    getItemsForVendor(fileId);
  }

  onFilterChange = (params) => {
    const { setPageNumber, setGridFilters, getItemsForVendor } = this.props;
    let filters = params.api.getFilterModel();
    filters = Object.keys(filters).map((key) => {
      let { values } = filters[key];
      if (!values){
        const { filter, type } = filters[key]
        let operator;
        if (type === 'equals'){
          operator = '=';
        } else if (type === 'lessThan') {
          operator = '<';
        } else if (type === 'lessThanOrEqual') {
          operator = '<=';
        } else if (type === 'greaterThan') {
          operator = '>';
        } else if (type === 'greaterThanOrEqual') {
          operator = '>=';
        }
        return {
          field: key,
          operator,
          value: filter
        }
      } else if (values.length !== 0) {
        if (key === 'days_of_sale') {
          values = Number(values.sale_days_filter);
        }
        if (key === 'vendors_1') {
          values = Number(values.vendors_filter);
          key = 'vendor_id'
        }
        return {
          field: key,
          operator: 'in',
          value: values
        }
      }
    });
    filters = filters.filter((filter) => {
      return filter && filter.value;
    });
    setGridFilters(filters);
    setPageNumber(1);

    const { fileId } = this.state;
    getItemsForVendor(fileId);
  }
  refreshGrid = () => {
    const { getItemsForVendor } = this.props;
    getItemsForVendor(this.state.fileId);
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
  }

  exportData = () => {
  }

  calculatePercentageForItemsEntries = (errored_entries, processed_entries, processing_entries) => {
    const total_entries = errored_entries + processed_entries +  processing_entries;

    const errored_entries_percentage = Math.round((errored_entries/total_entries) * (100));
    const processed_entries_percentage = Math.round((processed_entries/total_entries) * (100));
    const processing_entries_percentage = Math.round((processing_entries/total_entries) * (100));

    return { errored_entries_percentage, processed_entries_percentage, processing_entries_percentage };
  }

  formatAmount = (amount) => {
    let value = '';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  render() {
    const { vendor_items, fetchingDataForPO, fetching, fetchingAggregateData, pagination, total_records, net_total, margin, aggregateData, vendors, fileId, pageHeader, items_entries } = this.props;
    const { errored_entries, processed_entries, processing_entries } = items_entries;
    let entries_percentages = {};
    !(isEmpty(items_entries)) && (entries_percentages = this.calculatePercentageForItemsEntries(errored_entries, processed_entries, processing_entries));
    const { processing_entries_percentage, processed_entries_percentage, errored_entries_percentage } = entries_percentages;
  
    const vendorFilterList = vendors && vendors.map(({ id, name }) => ({
      key: name,
      value: id
    }));
    const columnDefinitions = [
      {
        headerName: 'ASIN',
        field: 'asin',
        width: 120,
        cellRenderer: ({ value }) => {
          if (value) {
            return `<a target="_blank" href='https://sellercentral.amazon.com/productsearch?q=${value}'>${value}</a>`;
          }
          return 'N/A';
        }
      }, {
        headerName: 'Cost',
        field: 'cost',
        width: 120,
        cellRendererFramework: (params) => {
          let { value } = params;
          if (value) {
            value = this.formatAmount(value);
          } else {
            value = 'N/A';
          }

          return (
            <div>
              {value}
            </div>
          );
        }
      },{
        headerName: 'UPC',
        field: 'upc',
        width: 150
      }, {
        headerName: 'Brand',
        field: 'brand.name',
        width: 250,
        sortable: false
      }, {
        headerName: 'Sales Rank',
        field: 'salesrank',
        menuTabs: ['filterMenuTab'],
        width: 130,
        filter: 'agNumberColumnFilter',
        filterParams: {
          suppressAndOrCondition: true,
          clearButton: true,
          newRowsAction: 'keep',
          filterOptions: [
            'equals','lessThan','lessThanOrEqual','greaterThan','greaterThanOrEqual'
          ]
        }
      }, {
        headerName: 'Margin',
        field: 'margin',
        width: 130,
        menuTabs: ['filterMenuTab'],
        filter: 'agNumberColumnFilter',
        filterParams: {
          suppressAndOrCondition: true,
          clearButton: true,
          newRowsAction: 'keep',
          filterOptions: [
            'equals','lessThan','lessThanOrEqual','greaterThan','greaterThanOrEqual'
          ]
        },
        cellRendererFramework: (params) => {
          let { value } = params;
          if (value) {
            value = round(value, 2).toFixed(2) + '%';
          } else {
            value = 'N/A';
          }

          return (
            <div>
              {value}
            </div>
          );
        }
      }, {
        headerName: 'Package Quantity',
        field: 'packagequantity',
        width: 150
      }, {
        headerName: 'BuyBox Price',
        field: 'buyboxprice',
        width: 120,
        cellRendererFramework: (params) => {
          let { value } = params;
          if (value) {
            value = this.formatAmount(value);
          } else {
            value = 'N/A';
          }

          return (
            <div>
              {value}
            </div>
          );
        }
      }, {
        headerName: 'Reference',
        children: [
          {
            headerName: 'Offer',
            field: 'vendorasin.referenceoffer',
            width: 85,
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
          },
          {
            headerName: 'Offer Type',
            field: 'vendorasin.referenceoffertype',
            width: 110,
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
          }
        ]
      }, {
        headerName: 'Fees',
        children: [
          {
            headerName: 'FBA',
            field: 'fbafee',
            width: 100,
            cellRendererFramework: (params) => {
              let { value } = params;
              if (value) {
                value = this.formatAmount(value);
              } else {
                value = 'N/A';
              }
    
              return (
                <div>
                  {value}
                </div>
              );
            }
          }, {
            headerName: 'Storage',
            field: 'storagefee',
            width: 100,
            cellRendererFramework: (params) => {
              let { value } = params;
              if (value) {
                value = this.formatAmount(value);
              } else {
                value = 'N/A';
              }
    
              return (
                <div>
                  {value}
                </div>
              );
            }
          }, {
            headerName: 'Variable Closing',
            field: 'variableclosingfee',
            width: 140,
            cellRendererFramework: (params) => {
              let { value } = params;
              if (value) {
                value = this.formatAmount(value);
              } else {
                value = 'N/A';
              }
    
              return (
                <div>
                  {value}
                </div>
              );
            }
          }, {
            headerName: 'Comm. Pct',
            field: 'commissionpct',
            width: 120,
            cellRenderer: ({ value }) => {
              if (value || value === 0) {
                return value;
              }
              return 'N/A';
            }
          }, {
            headerName: 'Comm Fee',
            field: 'commissiionfee',
            width: 120,
            cellRendererFramework: (params) => {
              let { value } = params;
              if (value) {
                value = this.formatAmount(value);
              } else {
                value = 'N/A';
              }
    
              return (
                <div>
                  {value}
                </div>
              );
            }
          },{
            headerName: 'Inbound Shipping',
            field: 'inboundshipping',
            width: 160,
            cellRendererFramework: (params) => {
              let { value } = params;
              if (value) {
                value = this.formatAmount(value);
              } else {
                value = 'N/A';
              }
    
              return (
                <div>
                  {value}
                </div>
              );
            }
          }
        ]
      }, {
        headerName: 'Profit',
        field: 'profit',
        width: 120,
        menuTabs: ['filterMenuTab'],
        filter: 'agNumberColumnFilter',
        filterParams: {
          suppressAndOrCondition: true,
          clearButton: true,
          newRowsAction: 'keep',
          filterOptions: [
            'equals','lessThan','lessThanOrEqual','greaterThan','greaterThanOrEqual'
          ]
        },
        cellRendererFramework: (params) => {
          let { value } = params;
          if (value) {
            value = this.formatAmount(value);
          } else {
            value = 'N/A';
          }

          return (
            <div>
              {value}
            </div>
          );
        }
      }, {
        headerName: 'Est Sales/Month',
        field: 'salespermonth',
        width: 140,
        menuTabs: ['filterMenuTab'],
        filter: 'agNumberColumnFilter',
        filterParams: {
          suppressAndOrCondition: true,
          clearButton: true,
          newRowsAction: 'keep',
          filterOptions: [
            'equals','lessThan','lessThanOrEqual','greaterThan','greaterThanOrEqual'
          ]
        },
        cellRenderer: ({ value }) => {
          if (value || value === 0) {
            return value;
          }
          return 'N/A';
        }
      }, {
        headerName: 'Lowest',
        children: [
          {
            headerName: 'FBA Offer',
            field: 'vendorasin.lowestfbaoffer',
            width: 130,
            cellRendererFramework: (params) => {
              let { value } = params;
              if (value) {
                value = this.formatAmount(value);
              } else {
                value = 'N/A';
              }
    
              return (
                <div>
                  {value}
                </div>
              );
            }
          }, {
            headerName: 'MFN Offer',
            field: 'vendorasin.lowestfbmoffer',
            width: 130,
            cellRendererFramework: (params) => {
              let { value } = params;
              if (value) {
                value = this.formatAmount(value);
              } else {
                value = 'N/A';
              }
    
              return (
                <div>
                  {value}
                </div>
              );
            }
          }
        ]
      }, {
        headerName: 'Offers',
        children: [
          {
            headerName: '# Total',
            field: 'totaloffers',
            width: 80,
            cellRenderer: ({ value }) => {
              if (value || value === 0) {
                return value;
              }
              return 'N/A';
            }
          }, {
            headerName: '# FBA',
            field: 'fbaoffers',
            width: 80,
            cellRenderer: ({ value }) => {
              if (value || value === 0) {
                return value;
              }
              return 'N/A';
            }
          }, {
            headerName: 'FBM',
            field: 'fbmoffers',
            width: 80,
            cellRenderer: ({ value }) => {
              if (value || value === 0) {
                return value;
              }
              return 'N/A';
            }
          }
        ]
      }, {
        headerName: 'IsBuybox FBA',
        field: 'vendorasin.isbuyboxfba',
        width: 130
      },
      {
        headerName: 'Product Category',
        field: 'product_category',
        width: 150,
        sortable: false,
        cellRenderer: ({ value }) => {
          if (value) {
            return value;
          }
          return 'N/A';
        }
      },
      {
        headerName: 'Ranked Category',
        field: 'ranked_category',
        width: 150,
        sortable: false,
        cellRenderer: ({ value }) => {
          if (value) {
            return value;
          }
          return 'N/A';
        }
      },
      {
        headerName: 'Product Type ID',
        field: 'vendorasin.product_type_id',
        width: 140,
        sortable: false
      }, {
        headerName: 'Ranked Category ID',
        sortable: false,
        field: 'vendorasin.ranked_category_id',
        width: 160
      },
      {
        headerName: 'Package',
        children: [
          {
            headerName: 'Weight',
            width: 110,
            field: 'vendorasin.packageweight',
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
          },
          { 
            headerName: 'Length',
            width: 110,
            field: 'vendorasin.packagelength',
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
           },
          { 
            headerName: 'Width',
            width: 110,
            field: 'vendorasin.packagewidth',
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
           },
          { 
            headerName: 'Height',
            width: 110,
            field: 'vendorasin.packageheight',
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
          }
        ]
      },
      {
        headerName: 'Dimensions',
        children: [
          {
            headerName: 'Weight',
            width: 110,
            field: 'vendorasin.weight',
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
          },
          { 
            headerName: 'Length',
            width: 110,
            field: 'vendorasin.length' ,
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
          },
          { 
            headerName: 'Width',
            width: 110,
            field: 'vendorasin.width',
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
          },
          { 
            headerName: 'Height',
            width: 110,
            field: 'vendorasin.height',
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
          }
        ]
      }
    ];
    return (
      <div id='mainDivForVendorProcessedInventory' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px', marginBottom:'10px' }}
          title='Processed Inventory'
          extra={[
            <Button key='1' type='default' onClick={this.renderProcessingCatalogs}>Processing</Button>,
            <Button key='2' type='default' onClick={this.renderFailureCatalogs} >Errors</Button>,
            <Button key='3' style={{marginRight:100}} type='primary' onClick={this.renderProcessedCatalogs}>Processed</Button>,
            // <Button key='4' type='primary' onClick={this.sendDataForPo} >Send to PO</Button>,
            // <Button key='5' type='primary' onClick={this.exportData} style={{ marginRight:10 }} >Export</Button>,
            // <Input key='6' onChange={(e) => { e.persist(); this.onKeywordFilterChange(e); }} placeholder="Search by Title/ASIN/SKU/FNSKU" style={{ width: 310 }} />
          ]}
        />
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={columnDefinitions}
              rowData={vendor_items}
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
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '120px' }}>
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
            <Col span={2}>
              <div>
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col>
                <div style={{ textAlign:'center'}}>
                  <div style={{ width: '50%', height: '100%', display:'inline-block', marginTop: '20px' }}>
                    <Progress percent={errored_entries_percentage} strokeColor='#F5212D' format={percent => `${percent}% (Failed: ${errored_entries})`}/>
                    <Progress percent={processing_entries_percentage} strokeColor='#1890FF' format={percent => `${percent}% (Processing: ${processing_entries})`}/>
                    <Progress percent={processed_entries_percentage} strokeColor='#52C41A' format={percent => `${percent}% (Processed: ${processed_entries})`}/>
                  </div>
                </div>
              </Col>
          </Row>
        </div>
      </div>
    );
  }
}

export default Grid;



