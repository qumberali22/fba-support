import React from 'react';
import { round, } from 'lodash';
import { notification, Popconfirm, Tooltip, Statistic, Spin, Divider, Row, Input, Pagination, PageHeader, Col, Select, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';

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
  }, 
  {
    id: 'filters',
    labelDefault: 'Filters',
    labelKey: 'filters',
    iconKey: 'filter',
    toolPanel: 'agFiltersToolPanel'
  }
],
  defaultToolPanel: false
};

class Grid extends React.Component {
  componentDidMount() {
    const { fetchVendorNames, getAllCatalogs } = this.props;
    getAllCatalogs().then(() => {
    }).then(() => {
      fetchVendorNames();
    });
  }

  state = {
    selectedVendorId: -1,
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

  selectVendorFilter = (vendorId) => {
    const { setVendorNameFilter, setPageNumber, getAllCatalogs, getProfitData, clearProfitData } = this.props;

    this.setState({selectedVendorId: Number(vendorId)});
    setVendorNameFilter(Number(vendorId));
    setPageNumber(1);
    getAllCatalogs().then(() => {
      if (!vendorId){
        clearProfitData();
      } else{
        getProfitData(Number(vendorId));
      }
    });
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

  confirmConfirmationForWipeClean = () => {
    const { wipeCleanAllVendorItems, getAllCatalogs } = this.props;
    const { selectedVendorId } = this.state;
    wipeCleanAllVendorItems(selectedVendorId).then(() => {
      getAllCatalogs().then(() => {
        const { result } = this.props;
        const { success, message } = result;
        if (success){
          notification.success({
            message: 'Wipe Clean',
            description: `${message}`,
            top: 60
          });
        } else {
          notification.error({
            message: 'Wipe Clean',
            description: `${message}`,
            top: 60
          });
        }
      }).catch(() => {
        notification.error({
          message: 'Wipe Clean',
          description: `Error in deleting vendor Items`,
          top: 60
        });
      });
    });
  }

  render() {
    const { vendor_items, fetchingGrid, fetchingForProfitData, profit_data, pagination, total_records, vendors, fetchingVendorsList, filters } = this.props;
    const { average_margin, average_profit, profitable_rows } = profit_data || {};
    let isVendorFilterEnabled = false;
    if (filters && filters.length){
      isVendorFilterEnabled = filters.filter((filter) => filter.field === 'vendor_id').length === 1;
    }
    
    const columnDefinitions = [
      {
        headerName:'',
        sortable:false,
        width:60,
        field: 'vendorasin.small_image',
        cellRendererFramework: ({data}) => {
          const { vendorasin } = data;
          const { small_image, large_image } = vendorasin;

          return (
            <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              <img src={small_image} style={{ height: '40px', width: '40px'}} />
            </div>
          );
        }
      },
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
        width: 150,
        cellRenderer: ({ value }) => {
          if (value) {
            return value;
          }
          return 'N/A';
        }
      }, {
        headerName: 'Vendor',
        field: 'vendor',
        width: 250,
        sortable: false
      }, {
        headerName: 'Vendor SKU',
        field: 'vendorsku',
        width: 130
      }, {
        headerName: 'Product Description',
        field: 'vendorasin.notes',
        width: 400,
        sortable: false
      }
      , {
        headerName: 'Brand',
        field: 'brand.name',
        width: 250,
        sortable: false
      }, {
        headerName: 'Sales Rank',
        field: 'salesrank',
        width: 130,
        filter: 'agNumberColumnFilter',
        filterParams: {
          suppressAndOrCondition: true,
          clearButton: true,
          newRowsAction: 'keep',
          filterOptions: [
            'equals','lessThan','lessThanOrEqual','greaterThan','greaterThanOrEqual'
          ]
        },
        menuTabs: ['filterMenuTab']
      },{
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
        field: 'vendorasin.ranked_category_id',
        width: 160,
        sortable: false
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
            <Input key='1' onChange={(e) => this.onKeywordFilterChange(e)} placeholder="Search by Title/ASIN/UPC" style={{ width: 200 }} />,
            <Select
                key='2'
                disabled={fetchingVendorsList}
                showSearch
                allowClear={true}
                maxTagCount={1}
                maxTagTextLength={10}
                mode='single'
                optionFilterProp='children'
                style={{ width: '270px', marginRight: 10 }}
                placeholder="Search by Vendors"
                onChange={this.selectVendorFilter}>
                {vendorNamesList && vendorNamesList}
            </Select>,
            <Popconfirm
              key='3'
              disabled={!isVendorFilterEnabled}
              placement='bottomRight'
              title='Are you sure you want to delete all items for this vendor?'
              onConfirm={this.confirmConfirmationForWipeClean}
              okText='Yes'
              cancelText='No'>

              <Button type='danger' disabled={!isVendorFilterEnabled} onClick={this.exportData} style={{ marginRight:10 }} icon="delete">Wipe clean</Button>
            </Popconfirm>
          ]}
        />
        <div style={{ height:'60px' }}>
          <Spin tip='Loading...' spinning={fetchingForProfitData}>
            <Row type="flex" justify='start' style={{marginLeft:22}}>
                <Col key='1' span={4}>
                  <Statistic title='Profitable Rows' value={profitable_rows || 'N/A'} />
                </Col>
                <Col key='2' span={4}>
                  <Statistic title='Average Profit:' value={average_profit || 'N/A'} />
                </Col>
                <Col key='3' span={4}>
                  <Statistic title='Average Margin:' value={average_margin || 'N/A'} />
                </Col>
              </Row>
          </Spin>
        </div>
        <Spin tip='Loading...' spinning={fetchingGrid}>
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



