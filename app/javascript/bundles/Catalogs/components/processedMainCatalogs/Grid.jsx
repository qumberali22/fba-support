import PropTypes from 'prop-types';
import React from 'react';
import { round, find } from 'lodash';
import moment from 'moment';
import { notification, Spin, Divider, Pagination, Modal, Icon, PageHeader, InputNumber, Input, Row, Col, Select, Checkbox, Button, Table } from 'antd';
import ReactOnRails from 'react-on-rails';
import axios from 'axios';
import { AgGridReact } from 'ag-grid-react';
import customDropDownFilter from './ag-grid/customDropdownFilter';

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
  componentDidMount() {
    const { fetchVendorNames, getAllCatalogs } = this.props;
    getAllCatalogs();
    fetchVendorNames();
  }

  // componentDidUpdate(nextProps){
  //   const { vendors } = this.props;
  //   if (this.gridApi && (vendors.length !== nextProps.vendors.length)){
  //     const vendorFilterList = vendors.map(({ name }) => (name));

  //     const vendorFilter = this.gridApi.getFilterInstance('vendor');
  //     vendorFilter.setFilterValues(vendorFilterList, false, false, vendorFilterList);
  //     vendorFilter.selectEverything();
  //     this.gridApi.onFilterChanged();
  //   }
  // }

  state = {
    isProcessed: true,
    isProcessing: false,
    isFailure: false
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getAllCatalogs } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getAllCatalogs();
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber, getAllCatalogs } = this.props;
    setPageNumber(pageNumber);
    getAllCatalogs();
  }

  onKeywordFilterChange = (event) => {
    const { setKeywordFilter, setPageNumber, getAllCatalogs } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getAllCatalogs();
  }

  onSortChange = (params) => {
    const { setSortOptions, getAllCatalogs } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getAllCatalogs();
  }

  onFilterChange = (params) => {
    const { setPageNumber, setGridFilters, getAllCatalogs, vendors } = this.props;
    let filters = params.api.getFilterModel();
    filters = Object.keys(filters).map((key) => {
      let { values } = filters[key];
      if (values.length !== 0) {
        if (key === 'vendor') {
          const { vendors } = this.props;
          const vendorIds = values && values.map((name) => {
            const { id } = vendors.find((vendor) => vendor.name === name);
            return id;
          });

          values = vendorIds;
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
    getAllCatalogs();
  }
  refreshGrid = () => {
    const {getAllCatalogs} = this.props;
    getAllCatalogs();
  }

  selectVendorFilter = (vendorIds) => {
    const { setVendorNameFilter, setPageNumber, getAllCatalogs } = this.props;
    vendorIds = vendorIds.map((vendorId) => Number(vendorId));
    
    setVendorNameFilter(vendorIds);
    setPageNumber(1);
    getAllCatalogs();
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

  renderProcessingCatalogs = () => {
    const { fileId } = this.props;
    this.props.history.push({
      pathname: '/react/catalogs/processing',
      search: `?id=${fileId}`
    });
  }

  renderFailureCatalogs = () => {
    const { fileId } = this.props;
    this.props.history.push({
      pathname: '/react/catalogs/errors',
      search: `?id=${fileId}`
    });
  }

  renderProcessedCatalogs = () => {
    const { fileId } = this.props;
    this.props.history.push({
      pathname: '/react/catalogs/processed',
      search: `?id=${fileId}`
    });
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
    const { vendor_items, fetching, pagination, total_records, vendors } = this.props;

    const vendorFilterList = vendors && vendors.map(({ id, name }) => ({
      key: name,
      value: id
    }));
    const columnDefinitions = [
      {
        headerName: 'ASIN',
        field: 'asin',
        width: 120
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
      }, {
        headerName: 'Item Name',
        field: 'vendortitle',
        width: 300
      }, {
        headerName: 'UPC',
        field: 'upc',
        width: 150
      }, {
        headerName: 'Vendor',
        field: 'vendor',
        width: 250,
        sortable: false,
        // filter: true,
        // filterParams: {
        //   newRowsAction: 'keep',
        //   cellHeight: 20,
        // }
      }, {
        headerName: 'Product Description',
        field: 'vendorasin.notes',
        width: 400
      }
      , {
        headerName: 'Brand',
        field: 'brand.name',
        width: 250
      }, {
        headerName: 'Sales Rank',
        field: 'salesrank',
        width: 130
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
        headerName: 'Amazon Offers',
        field: 'vendorasin.amazonoffer',
        width: 130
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
      }, {
        headerName: 'Product Type',
        field: 'vendorasin.product_type_id',
        width: 130
      }, {
        headerName: 'Ranked Category',
        field: 'vendorasin.ranked_category_id',
        width: 160
      },
      // {
      //   field: 'fileName',
      //   hide: true,
      //   filter: customDropDownFilter,
      //   filterParams: {
      //     newRowsAction: 'keep',
      //     filterDef: {
      //       filterOptions: [
      //         {
      //           name: 'file_name_filter',
      //           values: vendorFilterList && vendorFilterList
      //         }
      //       ]
      //     }
      //   }
      // },
      {
        headerName: 'Dimensions',
        children: [
          {
            headerName: 'Weight', width: 110, field: 'vendorasin.weight'
          },
          { headerName: 'Length', width: 110, field: 'vendorasin.length' },
          { headerName: 'Width', width: 110, field: 'vendorasin.width' },
          { headerName: 'Height', width: 110, field: 'vendorasin.height' }
        ]
      }
    ];
    let vendorNamesList = [];
    if (vendors && vendors.length) {
      vendorNamesList = vendors.map(({id, name}) => {
        return <Option key={id}>{name}</Option>;
      });
    }

    return (
      <div id='mainDivForInventoryListings' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <Divider style={{backgroundColor: 'black'}}/>
        <PageHeader
          style={{ height: '54px', marginBottom:'10px' }}
          title='Inventory Listings'
          extra={[
            // <Button key='1' type='primary' onClick={this.sendDataForPo} >Send to PO</Button>,
            // <Button key='2' type='primary' onClick={this.exportData} style={{ marginRight:10 }} >Export</Button>,
            <Select
                key='1'
                showSearch
                maxTagCount={1}
                maxTagTextLength={10}
                mode="multiple"
                optionFilterProp='children'
                style={{ width: '270px', marginRight: 10 }}
                placeholder="Search by Vendors"
                onChange={this.selectVendorFilter}>
                {vendorNamesList && vendorNamesList}
            </Select>,
            <Input key='2' onChange={(e) => this.onKeywordFilterChange(e)} placeholder="Search by Title/ASIN/UPC" style={{ width: 310 }} />
          ]}
        />
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', paddingLeft:'25px', paddingRight: '25px', paddingTop: '10px' }}>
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
        <div style={{ marginTop: '10px', marginBottom: '3px', height: '25px' }}>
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
}

export default Grid;



