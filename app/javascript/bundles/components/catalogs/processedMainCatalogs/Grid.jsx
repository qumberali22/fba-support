import React from 'react';
import { round,isEmpty } from 'lodash';
import { notification, Popconfirm, Icon, Statistic, Spin, Divider, Row, Input, Pagination, PageHeader, Col, Select, Button } from 'antd';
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

let nodeToBeUpdated;

class Grid extends React.Component {
  componentDidMount() {
    const { fetchVendorNames, getAllCatalogs } = this.props;
    getAllCatalogs().then(() => {
    }).then(() => {
      fetchVendorNames();
    });
  }

  componentDidUpdate(prevProps) {
    if (!this.props.fetchingGrid && this.gridApi) {
      if (this.props.vendor_items && this.props.vendor_items.length > 0) {
        if (nodeToBeUpdated && this.props.updatedVendorItem && (!(isEmpty(this.props.updatedVendorItem)))) {
          nodeToBeUpdated.data = this.props.updatedVendorItem;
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
    const { wipeCleanAllVendorItems, getAllCatalogs, getProfitData } = this.props;
    const { selectedVendorId } = this.state;
    wipeCleanAllVendorItems(selectedVendorId).then(() => {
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
      getAllCatalogs().then(() => {
        getProfitData(Number(selectedVendorId));
      });
    }).catch(() => {
      notification.error({
        message: 'Wipe Clean',
        description: `Error in deleting vendor Items`,
        top: 60
      });
    });
  }

  updateSalesPerMonth = (params) => {
    if (params.newValue != params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const salesPerMonth = Number(params.newValue);
        if (salesPerMonth >= 0){
          const { data, colDef, node } = params;
          const { field } = colDef;
          const { id } = data;
          const { updateListingsData } = this.props;
          nodeToBeUpdated = node;

          updateListingsData(id, field, salesPerMonth);
          return true;
        } else {
          notification.warning({
            message: 'Please enter a valid Estimated sales/month!',
            duration: 3,
            top: 60
          });
          return false;
        }

      } else {
          notification.warning({
            message: 'Please enter a valid Estimated sales/month!',
            duration: 3,
            top: 60
          });
      }
    }

    return false;
  }

  updateItemName = (params) => {
    if (params.newValue !== params.oldValue) {
      if (params.newValue && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const itemName = params.newValue
        const { data, colDef, node } = params;
        const { field } = colDef;
        const { id } = data;
        const { updateListingsData } = this.props;
        nodeToBeUpdated = node;

        updateListingsData(id, field, itemName);
        return true;

      } else {
          notification.warning({
            message: 'Please enter a valid Item name!',
            duration: 3,
            top: 60
          });
      }
    }

    return false;
  }

  updateSalesRank = (params) => {
    if (params.newValue != params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const salesRank = Number(params.newValue);
        if (salesRank >= 0){
          const { data, colDef, node } = params;
          const { field } = colDef;
          const { id } = data;
          const { updateListingsData } = this.props;
          nodeToBeUpdated = node;

          updateListingsData(id, field, salesRank);
          return true;
        } else {
          notification.warning({
            message: 'Please enter a valid Sales Rank!',
            duration: 3,
            top: 60
          });
          return false;
        }

      } else {
          notification.warning({
            message: 'Please enter a valid Sales Rank!',
            duration: 3,
            top: 60
          });
      }
    }

    return false;
  }

  updateUpc = (params) => {
    if (params.newValue !== params.oldValue) {
      if (params.newValue && (!(/^[0-9]+$/.test(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const upc = params.newValue
        const { data, colDef, node } = params;
        const { field } = colDef;
        const { id } = data;
        const { updateListingsData } = this.props;
        nodeToBeUpdated = node;

        updateListingsData(id, field, upc);
        return true;

      } else {
          notification.warning({
            message: 'Please enter a valid UPC!',
            duration: 3,
            top: 60
          });
      }
    }

    return false;
  }

  updateVendorSku = (params) => {
    if (params.newValue !== params.oldValue) {
      if (params.newValue && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const vendorSku = params.newValue
        const { data, colDef, node } = params;
        const { field } = colDef;
        const { id } = data;
        const { updateListingsData } = this.props;
        nodeToBeUpdated = node;

        updateListingsData(id, field, vendorSku);
        return true;

      } else {
          notification.warning({
            message: 'Please enter a valid vendor SKU!',
            duration: 3,
            top: 60
          });
      }
    }

    return false;
  }

  updateFbaFee = (params) => {
    if (params.newValue != params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const fbaFee = Number(params.newValue);
        if (fbaFee >= 0){
          const { data, colDef, node } = params;
          const { field } = colDef;
          const { id } = data;
          const { updateListingsData } = this.props;
          nodeToBeUpdated = node;

          updateListingsData(id, field, fbaFee);
          return true;
        } else {
          notification.warning({
            message: 'Please enter a valid FBA fee!',
            duration: 3,
            top: 60
          });
          return false;
        }

      } else {
          notification.warning({
            message: 'Please enter a valid FBA fee!',
            duration: 3,
            top: 60
          });
      }
    }

    return false;
  }

  updateCost = (params) => {
    if (params.newValue !== params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const cost = Number(params.newValue);
        if (cost >= 0){
          const { data, colDef, node } = params;
          const { field } = colDef;
          const { id } = data;
          const { updateListingsData } = this.props;
          nodeToBeUpdated = node;

          updateListingsData(id, field, cost);
          return true;
        } else {
          notification.warning({
            message: 'Please enter a valid cost!',
            duration: 3,
            top: 60
          });
          return false;
        }

      } else {
          notification.warning({
            message: 'Please enter a valid cost!',
            duration: 3,
            top: 60
          });
      }
    }

    return false;
  }

  updateBuyBoxPrice = (params) => {
    if (params.newValue !== params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const buyBoxPrice = Number(params.newValue);
        if (buyBoxPrice >= 0){
          const { data, colDef, node } = params;
          const { field } = colDef;
          const { id } = data;
          const { updateListingsData } = this.props;
          nodeToBeUpdated = node;

          updateListingsData(id, field, buyBoxPrice);
          return true;
        } else {
          notification.warning({
            message: 'Please enter a valid Buy box price!',
            duration: 3,
            top: 60
          });
          return false;
        }

      } else {
          notification.warning({
            message: 'Please enter a valid Buy box price!',
            duration: 3,
            top: 60
          });
      }
    }

    return false;
  }

  updatePackageQuantity = (params) => {
    if (params.newValue != params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))){
        const packCount = Number(params.newValue);
        if (packCount >= 0){
          const { data, colDef, node } = params;
          const { field } = colDef;
          const { id } = data;
          const { updateListingsData } = this.props;
          nodeToBeUpdated = node;

          updateListingsData(id, field, packCount);
          return true;
        } else {
          notification.warning({
            message: 'Please enter a valid Package quantity!',
            duration: 3,
            top: 60
          });
          return false;
        }

      } else {
          notification.warning({
            message: 'Please enter a valid Package quantity!',
            duration: 3,
            top: 60
          });
      }
    }

    return false;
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
          const { small_image, large_image } = vendorasin || {};

          return (
            <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              <img src={(small_image && small_image.length === 0 || (!small_image)) ? '/assets/no-image.png' : small_image} style={{ height: '40px', width: '40px'}} />
            </div>
          );
        }
      },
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
        editable: true,
        valueSetter: this.updateCost,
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
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        }
      }, {
        headerName: 'Item Name',
        field: 'vendortitle',
        editable: true,
        valueSetter: this.updateItemName,
        width: 300,
        cellRenderer: ({ value }) => {
          if (value) {
            return value;
          }
          return 'N/A';
        }
      }, {
        headerName: 'UPC',
        field: 'upc',
        width: 150,
        editable: false,
        valueSetter: this.updateUpc,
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
        width: 130,
        editable: true,
        valueSetter: this.updateVendorSku,
        cellRenderer: ({ value }) => {
          if (value) {
            return value;
          }
          return 'N/A';
        }
      },{
        headerName: 'Profit',
        field: 'profit',
        width: 90,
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
        },
        cellStyle: params => (!params.value || params.value.length === 0) ? {'text-align': 'center'} : (params.value < 0)  ? {'background-color': 'red', color: 'white', 'text-align': 'center'} : {'background-color': '#54FF48', 'text-align': 'center', color: 'black'}
      },{
        headerName: 'Margin',
        field: 'margin',
        width: 90,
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
        },
        cellStyle: {'text-align': 'center'}
      }, {
        headerName: 'Product Description',
        field: 'vendorasin.notes',
        width: 400,
        sortable: false,
        cellRenderer: ({ value }) => {
          if (value) {
            return value;
          }
          return 'N/A';
        }
      }
      , {
        headerName: 'Brand',
        field: 'brand.name',
        width: 250,
        sortable: false
      }, {
        headerName: 'Sales Rank',
        field: 'vendorasin.salesrank',
        width: 130,
        editable: true,
        valueSetter: this.updateSalesRank,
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
      }, {
        headerName: 'Package Quantity',
        field: 'vendorasin.packagequantity',
        width: 150,
        editable: true,
        valueSetter: this.updatePackageQuantity,
      }, {
        headerName: 'BuyBox Price',
        field: 'vendorasin.buyboxprice',
        editable: true,
        valueSetter: this.updateBuyBoxPrice,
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
            editable: true,
            valueSetter: this.updateFbaFee,
            field: 'vendorasin.fbafee',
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
            field: 'current_storage_fee',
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
            field: 'vendorasin.variableclosingfee',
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
            field: 'vendorasin.commissionpct',
            width: 120,
            cellRenderer: ({ value }) => {
              if (value || value === 0) {
                return value;
              }
              return 'N/A';
            }
          }, {
            headerName: 'Comm Fee',
            field: 'vendorasin.commissiionfee',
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
        headerName: 'Est Sales/Month',
        field: 'vendorasin.salespermonth',
        width: 140,
        editable: true,
        valueSetter: this.updateSalesPerMonth,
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
      },{
        headerName: 'Review',
        field: 'vendorasin.review',
        width: 90,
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
            field: 'vendorasin.totaloffers',
            width: 80,
            cellRenderer: ({ value }) => {
              if (value || value === 0) {
                return value;
              }
              return 'N/A';
            }
          }, {
            headerName: '# FBA',
            field: 'vendorasin.fbaoffers',
            width: 80,
            cellRenderer: ({ value }) => {
              if (value || value === 0) {
                return value;
              }
              return 'N/A';
            }
          }, {
            headerName: 'FBM',
            field: 'vendorasin.fbmoffers',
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
            <Input key='1' onChange={(e) => this.onKeywordFilterChange(e)} placeholder="Search by Title/ASIN/UPC" style={{ width: 192,marginRight:5 }} />,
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
                  <Statistic title='Average Profit:' precision={2} value={average_profit || 'N/A'} />
                </Col>
                <Col key='3' span={4}>
                  <Statistic title='Average Margin:' precision={2} value={average_margin || 'N/A'} />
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
                enableCellTextSelection={true}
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
