import React from "react";
import { Popover, Drawer, Spin, Row, Col, PageHeader, Pagination, Icon, Input, Table, Tag, Button, Modal, Checkbox, Select, Tooltip, notification, Switch, Form, Statistic } from 'antd';
import { AgGridReact } from "ag-grid-react";
import _, { isEmpty, round, find } from 'lodash';

import { downloadPurchaseOrderPDF, getPOPDF } from '../../../../actions/utils/generatePDF';
import CompanyAddressForm from '../simplePurchaseOrder/addressFormComponents/companyAddressForm.jsx';
import VendorAddressForm from '../simplePurchaseOrder/addressFormComponents/vendorAddressForm.jsx';
import ScheduledFeedJob from './ScheduledFeedJob.jsx';
import FeedJobModal from './FeedJobModal.jsx';
import IpiStorageInfoModal from './IpiStorageInfoModal.jsx';
import ShippedQuantityErrorModal from './ShippedQuantityErrorModal.jsx';
import EmailPromptModal from './EmailPromptModal';

import { exportAsXlsx } from '../../../../actions/utils/export';
import PurchaseOrdersSummaryGrid from '../../customComponents/PurchaseOrdersSummaryGrid.jsx';
import moment from "moment";

const { confirm } = Modal;
const { Option } = Select;
const ButtonGroup = Button.Group;

const formatValue = (value) => {
  value = (value || 0);
  return `$${value.toFixed(2)}`;
}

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

  state = {
    pagination: {},
    allowGatedProductList: [],
    holdForPictureIdList: [],
    showDownloadPDFButton: false,
    showIgnoreGatedButton: false,
    isModalForVendorAddressVisible: false,
    isDrawerVisibleForConfirmation: false,
    defaultVendorAddress: -1,
    defaultCompanyAddress: -1,
    isModalForCompanyAddressVisible: false,
    appWarehouses: true,
    sendEmail: true,
    isFeedModalVisible: false,
    childNodeToBeRefreshed: {},
    isChildNodeCheckboxChecked: false,
    is_invoice_number: false,
    isDrawerVisibleForStoragePO: false,

    tag: '',
    poNameErrorMessage: '',
    isIpiStorageModalVisible: false,
    isShippedQuantityErrorModalVisible: false,
    shippedQuantityErrors: [],
    lastRefreshedAt: null,
    isEmailPromptModalVisible: false
  }

  componentDidMount() {
    const queryString = window.location.pathname;
    const formattedQueryString = queryString.split('/');
    const vendorId = Number(formattedQueryString[3]);

    const { getFeedJobs, getPurchaseOrderDetails, getCompanyAddresses, setVendorId, validatePoCode, getIpiStorageInformation } = this.props || {};
    setVendorId(vendorId);

    getFeedJobs(vendorId);
    getIpiStorageInformation();
    getPurchaseOrderDetails().then(({ payload }) => {
      const { vendor_addresses, company, vendor } = payload || {};
      const { id, file_as_po_name, last_refreshed_at } = vendor || {};
      validatePoCode(id, file_as_po_name).then((res) => {
        const { tag, message, success } = res || {}
        this.setState({ tag })
      })
      if (vendor_addresses && vendor_addresses.length) {
        const { id } = vendor_addresses.find(({ default_address }) => default_address);
        this.setState({
          defaultVendorAddress: id
        });
      }

      getCompanyAddresses(company.id).then(({ payload }) => {
        const company_addresses = payload;
        if (company_addresses && company_addresses.length) {
          if (company_addresses && company_addresses.length) {
            const companyAddress = company_addresses.find(({ owner_address }) => owner_address);
            const { id } = companyAddress || {};
            this.setState({
              defaultCompanyAddress: id
            });
          }
        }
      });

      this.setState({ lastRefreshedAt: last_refreshed_at });
    });
  }

  componentWillUnmount() {
    const { clearReducerState } = this.props;
    clearReducerState();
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

  showDeleteConfirm = () => {
    const deleteSelectedItems = this.handleDelete;
    confirm({
      title: 'Are you sure you want to delete the selected PO items?',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      onOk() {
        deleteSelectedItems();
      }
    });
  }

  clearChildRefreshedRow = () => {
    this.setState({
      childNodeToBeRefreshed: {}
    });
  };

  componentDidUpdate(prevProps) {
    if (!this.props.fetchiing && this.gridApi) {
      if (this.props.purchaseOrders && this.props.purchaseOrders.length > 0) {
        if (nodeToBeUpdated && this.props.updatedPurchaseOrder && (!(isEmpty(this.props.updatedPurchaseOrder)))) {
          nodeToBeUpdated.data = this.props.updatedPurchaseOrder;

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
  updateAdditionalCost = ({ params, columnName }) => {
    if (params.newValue !== params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))) {
        const additionalCost = Number(params.newValue);
        if (additionalCost > 0 || (columnName === 'ship_fee' && additionalCost >= 0)) {
          const { data, node } = params;
          const { id } = data;
          const { updatePOItem, clearSelectedItems } = this.props;
          nodeToBeUpdated = node;

          updatePOItem({
            purchaseOrderItemId: id,
            columnName,
            updatedValue: params.newValue
          });

          clearSelectedItems();
          this.gridApi.deselectAll();

          return true;
        } else {
          notification.warning({
            message: 'Please enter a valid Value!',
            duration: 3,
            top: 60
          });
          return false;
        }
      } else {
        notification.warning({
          message: 'Please enter a valid Value!',
          duration: 3,
          top: 60
        });
      }
    }
    return false;
  }

  updateCost = (params) => {
    if (params.newValue !== params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))) {
        const cost = Number(params.newValue);
        if (cost > 0) {
          const { data, node } = params;
          const { id } = data;
          const { updatePurchaseOrder, clearSelectedItems } = this.props;
          nodeToBeUpdated = node;
          updatePurchaseOrder(id, 'vendor_item', 'cost', params.newValue);
          clearSelectedItems();
          this.gridApi.deselectAll();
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

  updateOrderQuantity = (params) => {
    const { updatePOItem, clearSelectedItems } = this.props;
    let { newValue, oldValue, node } = params;
    const { id, case_quantity, bundle_quantity } = params.data;

    let isValueChanged = false;
    let error = null;
    if (newValue) {
      newValue = parseInt(newValue, 10);
      oldValue = parseInt(oldValue, 10);

      if (newValue > 0 && newValue !== oldValue) {
        if (case_quantity && ((newValue % case_quantity) !== 0)) {
          error = 'Order Quantity must be divisible by Case Quantity!';
        } else if (bundle_quantity && (newValue % bundle_quantity) !== 0) {
          error = 'Order Quantity must be divisible by Bundle Quantity!';
        } else {
          params.data.order_quantity = newValue;
          isValueChanged = true;
          nodeToBeUpdated = node;

          updatePOItem({
            purchaseOrderItemId: id,
            columnName: 'order_quantity',
            updatedValue: params.newValue
          });

          clearSelectedItems();
          this.gridApi.deselectAll();
        }
      } else {
        error = 'Please enter a Valid Order Quantity!';
      }
    } else {
      error = 'Please enter a Valid Order Quantity!';
    }

    if (error) {
      notification.error({
        message: error,
        duration: 5,
        top: 60
      });
    }

    return isValueChanged;
  }

  updateBundleQuantity = (params) => {
    if (params.newValue !== params.oldValue) {
      if (params.newValue && (!(isNaN(params.newValue))) && (!isEmpty(params.newValue)) && (!(params.newValue.trim() === ''))) {
        const packCount = Number(params.newValue);
        if (packCount > 0) {
          const { data, node } = params;
          const { id } = data;
          const { updatePOItem, clearSelectedItems } = this.props;
          nodeToBeUpdated = node;

          updatePOItem({
            purchaseOrderItemId: id,
            columnName: 'bundle_quantity',
            updatedValue: params.newValue
          });

          clearSelectedItems();
          this.gridApi.deselectAll();

          return true;
        } else {
          notification.warning({
            message: 'Please enter a valid pack!',
            duration: 3,
            top: 60
          });
          return false;
        }
      } else {
        notification.warning({
          message: 'Please enter a valid pack count!',
          duration: 3,
          top: 60
        });
      }
    }
    return false;
  }

  columnDefinitions = [
    {
      headerName: '',
      field: '',
      menuTabs: [],
      pinned: true,
      width: 40,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      sortable: false,
      cellRenderer: ({ data, node }) => {
        const { selectedItems } = this.props;
        const { poItem } = selectedItems.find(({ poItem }) => poItem.id === data.id) || {};
        if (poItem && poItem.id) {
          node.setSelected(true, false, true);
        }
      }
    },
    {
      headerName: 'ID',
      field: 'id',
      width: 90,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Created At',
      field: 'created_at',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Name',
      field: 'vendortitle',
      width: 220,
      cellRenderer: ({ value, data }) => {
        const { seller_sku } = data || {};
        const { item_name } = seller_sku || {};
        return (value || item_name || 'N/A')
      }
    }, {
      headerName: 'SKU',
      field: 'sku',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKU Status',
      field: 'sku_status',
      width: 150,
      cellRendererFramework: ({ value }) => {
        if (value && value === 'OK') {
          return (
            <div>
              <Tag color='#23C220'>{value}</Tag>
            </div>
          );
        } else if (value && value === "TO BE CREATED") {
          return (
            <div>
              <Tooltip placement="leftBottom" title={value}>
                <Tag color='#FFC300'>{value}</Tag>
              </Tooltip>
            </div>
          );
        } else if (value && value !== 'OK') {
          return (
            <div>
              <Tooltip placement="leftBottom" title={value}>
                <Tag color='#FF4848'>{value}</Tag>
              </Tooltip>
            </div>
          );
        }
        return <div>N/A</div>;
      }
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 120,
      exportRenderer: ({ value }) => value || 'N/A',
      cellRenderer: ({ value }) => {
        if (value) {
          return `<a target="_blank" href='https://sellercentral.amazon.com/productsearch?q=${value}'>${value}</a>`;
        }
        return 'N/A';
      }
    }, {
      headerName: 'VendorSKU',
      field: 'vendorsku',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'UPC',
      field: 'upc',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Vendor UPC',
      field: 'vendor_upc',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Reorders',
      field: 'automatic_generated',
      width: 130,
      cellRendererFramework: ({ value }) => {
        if (value) {
          return (
            <div>
              <Tag color='teal'>Yes</Tag>
            </div>
          );
        }

        return <div>No</div>;
      }
    }, {
      headerName: 'Restock',
      children: [{
        headerName: 'Unit Sold(90 Days)',
        field: 'sold_units',
        width: 140
      }, {
        headerName: 'In Stock Days',
        field: 'days_of_sale',
        width: 130
      }, {
        headerName: 'Available Units',
        field: 'fulfillable_quantity',
        width: 130
      }, {
        headerName: 'Sale Velocity',
        field: 'sales_velocity_for',
        width: 130
      }, {
        headerName: 'Suggested Order(Singles)',
        field: 'suggested_order_quantity',
        width: 140,
        editable: true
      }]
    }, {
      headerName: 'Quantity',
      children: [{
        headerName: 'Order (Singles)',
        field: 'order_quantity',
        width: 130,
        editable: true,
        valueSetter: this.updateOrderQuantity,
        cellRendererFramework: ({ value }) => {
          if (!value || value < 0) {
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
        headerName: 'Not Received',
        field: 'not_received',
        width: 130
      }, {
        headerName: 'Case',
        field: 'case_quantity',
        width: 100,
        cellRenderer: ({ value }) => {
          if (value && value > 0) {
            return value;
          }
          return 'N/A';
        }
      }, {
        headerName: 'Bundle',
        field: 'bundle_quantity',
        width: 100,
        editable: true,
        valueSetter: this.updateBundleQuantity,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {value && value >= 0 ? value : 'N/A'}
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        }
      }]
    }, {
      headerName: 'Cost',
      children: [{
        headerName: 'Unit',
        field: 'cost',
        width: 110,
        editable: true,
        valueSetter: this.updateCost,
        cellRendererFramework: (params) => {
          let { value } = params;
          if (value && value >= 0) {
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
        headerName: 'Ship Fee',
        field: 'ship_fee',
        width: 100,
        editable: true,
        filter: false,
        exportRenderer: ({ value }) => this.formatAmount(value),
        cellRendererFramework: (params) => {
          let { value } = params;
          return (
            <div>
              {this.formatAmount(value)}
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        },
        valueSetter: (params) => this.updateAdditionalCost({ params, columnName: 'ship_fee' })
      }, {
        headerName: 'Order',
        field: 'order_cost',
        width: 100,
        cellRenderer: ({ value }) => this.formatAmount(value)
      }, {
        headerName: 'Bundle',
        field: 'bundle_cost',
        width: 100,
        cellRenderer: ({ value }) => this.formatAmount(value)
      }]
    }, {
      headerName: 'Prep Estimate',
      field: 'prep_fee_estimate',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value && value >= 0) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Sell Price',
      field: 'list_price',
      width: 130,
      editable: (params) => (!params.data.buyboxprice),
      cellStyle: ({ value, data }) => {
        value = data.buyboxprice || value;
        if (!value) {
          return ({ 'background-color': 'red', color: 'black', 'text-align': 'center' })
        }

        return ({ 'text-align': 'center' })
      },
      valueSetter: (params) => this.updateAdditionalCost({ params, columnName: 'list_price' }),
      exportRenderer: ({ value, data }) => this.formatAmount(value || data.buyboxprice),
      cellRendererFramework: ({ value, data }) => {
        value = data.buyboxprice || value;

        if (data.buyboxprice) {
          return (
            <div>
              {this.formatAmount(value)}
            </div>
          );
        }

        return (
          <Tooltip title="We don't have any Buy Box available. So please add Sell Price.">
            <div>
              {this.formatAmount(value)}
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          </Tooltip>
        );
      }
    }, {
      headerName: 'BBP',
      field: 'buyboxprice',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Profit',
      field: 'bundle_profit',
      width: 130,
      cellStyle: ({ value }) => (!value || value.length === 0) ? { 'text-align': 'center' } : (value < 0) ? { 'background-color': 'red', color: 'white', 'text-align': 'center' } : { 'background-color': '#54FF48', 'text-align': 'center', color: 'black' },
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'SalesRank',
      field: 'salesrank',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Margin',
      field: 'bundle_margin',
      width: 130,
      cellRenderer: ({ value }) => this.formatPercent(value)
    }, {
      headerName: 'FBAfee',
      field: 'fbafee',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'ComPCT',
      field: 'commissionpct',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'ComFee',
      field: 'commissiionfee',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'EST',
      field: 'salespermonth',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Offer',
      field: 'totaloffers',
      width: 130,
      cellRenderer: ({ value }) => (value >= 0) ? value : 'N/A'
    }, {
      headerName: 'FBM',
      field: 'fbmoffers',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'ItemID',
      field: 'item_id',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }
  ];

  refreshGrid = () => {
    const { getPurchaseOrderDetails } = this.props;
    getPurchaseOrderDetails(false);
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getPurchaseOrderDetails } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getPurchaseOrderDetails(false);
  }

  onPageChange = (pageNumber) => {
    const { getPurchaseOrderDetails, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getPurchaseOrderDetails(false);
  }

  onSortChange = (params) => {
    const { setSortOptions, getPurchaseOrderDetails } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getPurchaseOrderDetails();
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getPurchaseOrderDetails } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getPurchaseOrderDetails();
  }, 500)

  handleSelectionChange = () => {
    const { pagination, setSelectedItems } = this.props;
    if (this.gridApi && this.state.pagination && pagination.pageNumber === this.state.pagination.pageNumber) {
      let { selectedItems } = this.props;
      selectedItems = selectedItems.filter(item => item.pageNo !== pagination.pageNumber);

      const selectedItemsThisPage = this.gridApi.getSelectedNodes().map(({ data }) => {
        return {
          pageNo: pagination.pageNumber,
          poItem: {
            ...data
          }
        };
      });
      selectedItems = selectedItems.concat(selectedItemsThisPage);

      if (selectedItemsThisPage.length === 0) {
        selectedItems = selectedItems.filter(item => item.pageNo !== pagination.pageNumber);
      }
      setSelectedItems(selectedItems);
    }
  };
  handlePaginationChange = () => {
    const { pagination } = this.props;
    this.setState({
      pagination
    });
  };

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  clearLocalState = () => {
    this.setState({
      allowGatedProductList: [],
      holdForPictureIdList: [],
      showDownloadPDFButton: false,
      showIgnoreGatedButton: false,
      isDrawerVisibleForConfirmation: false
    });
    this.gridApi.deselectAll();
  }

  mapListForDownloading = (selectedRows) => {
    const mappedList = selectedRows.map(({ id, vendortitle, cost, order_quantity, case_quantity, upc, vendorsku }) => {
      const vendoritem = {
        vendortitle,
        vendorsku,
        cost,
        upc
      };
      return {
        vendoritem,
        vendorsku,
        order_quantity,
        case_quantity,
        id
      };
    });
    return mappedList;
  }

  handleDownloadPDF = () => {
    const { allowGatedProductList, isDrawerVisibleForStoragePO } = this.state;
    const { getPurchaseOrderDetails, getFeedJobs, vendorId, pendingPoIndex, clearValidatedOrderItems, clearPendingPoIndex, company, getBase64Image } = this.props;
    const { name: companyName, logo } = company || {};
    const { url: logoUrl } = logo || {};
    const { po_name, vendor, customer_code, po_code, ship_from, ship_to } = pendingPoIndex || {};
    const { processedFeedItems } = this.props;
    let mappedList = [];

    let base64Image = null;

    const sendToDownloadPOPDF = () => {
      const { name } = vendor;

      const orderInformation = {
        name: po_name,
        vendor: name,
        customer_code,
        po_code,
        date: moment().format('LL'),
        shipFrom: ship_from,
        shipTo: ship_to,
        companyName,
        imageUrl: base64Image
      };

      if (isDrawerVisibleForStoragePO) {
        const { storagePurchaseOrders } = this.props;
        let storagePOItems = storagePurchaseOrders;
        storagePOItems = storagePOItems.map(({ poItem }) => {
          return poItem;
        });
        mappedList = this.mapListForDownloading(storagePOItems);
      }
      else {
        let purchaseOrderItems = [];
        if (allowGatedProductList && allowGatedProductList.length) {
          purchaseOrderItems = processedFeedItems.filter(({ id, sku_status }) => id !== allowGatedProductList.includes(id) || sku_status === 'OK');
        } else {
          purchaseOrderItems = processedFeedItems.filter(({ sku_status }) => (sku_status === 'OK'));
        }
        mappedList = this.mapListForDownloading(purchaseOrderItems);
      }

      downloadPurchaseOrderPDF({
        orderInformation,
        orderLineItems: mappedList
      });

      if (isDrawerVisibleForStoragePO) {
        const { clearStoragePOItems } = this.props;
        this.setState({
          isDrawerVisibleForStoragePO: false,
          showDownloadPDFButton: false
        })
        this.gridApi.deselectAll();
        clearStoragePOItems();
      }
      else {
        this.clearLocalState();
        clearValidatedOrderItems();
        getFeedJobs(vendorId);
      }

      clearPendingPoIndex();
      getPurchaseOrderDetails();
    }

    if (logoUrl) {
      getBase64Image(logoUrl).then(({ payload }) => {
        ({ base64Image } = payload);

        sendToDownloadPOPDF();
      }).catch((error) => {
        if (isDrawerVisibleForStoragePO) {
          const { clearStoragePOItems } = this.props;
          this.setState({
            isDrawerVisibleForStoragePO: false,
            showDownloadPDFButton: false
          })
          this.gridApi.deselectAll();
          clearStoragePOItems();
        }
        else {
          this.clearLocalState();
          clearValidatedOrderItems();
          getFeedJobs(vendorId);
        }

        clearPendingPoIndex();
        getPurchaseOrderDetails();
        notification.error({
          top: 65,
          message: 'CONVERT COMPANY IMAGE FOR PDF',
          description: error.message
        });
      });
    } else {
      sendToDownloadPOPDF();
    }
  }

  sendPurchaseOrderEmailPDF = () => {
    const { allowGatedProductList } = this.state;
    const { pendingPoIndex, sendPurchaseOrderConfirmEmail, company, getBase64Image } = this.props;
    const { name: companyName, logo } = company || {};
    const { url: logoUrl } = logo || {};
    const { po_name, vendor, ship_from, ship_to, id: pendingPoIndexId, customer_code, po_code } = pendingPoIndex || {};
    const { processedFeedItems } = this.props;
    let mappedList = [];

    let base64Image = null;

    const sendToDownloadPOPDF = () => {
      const { name } = vendor;

      const orderInformation = {
        name: po_name,
        vendor: name,
        customer_code,
        po_code,
        date: moment().format('LL'),
        shipFrom: ship_from,
        shipTo: ship_to,
        companyName,
        imageUrl: base64Image
      };

      let purchaseOrderItems = [];
      if (allowGatedProductList && allowGatedProductList.length) {
        purchaseOrderItems = processedFeedItems.filter(({ id, sku_status }) => id !== allowGatedProductList.includes(id) || sku_status === 'OK');
      } else {
        purchaseOrderItems = processedFeedItems.filter(({ sku_status }) => (sku_status === 'OK'));
      }
      mappedList = this.mapListForDownloading(purchaseOrderItems);

      const purchaseOrderPdf = getPOPDF({
        orderInformation,
        orderLineItems: mappedList
      });

      sendPurchaseOrderConfirmEmail(pendingPoIndexId, purchaseOrderPdf);
    }

    if (logoUrl) {
      getBase64Image(logoUrl).then(({ payload }) => {
        ({ base64Image } = payload);

        sendToDownloadPOPDF();
      }).catch((error) => {
        notification.error({
          top: 65,
          message: 'CONVERT COMPANY IMAGE FOR PDF',
          description: error.message
        });
      });
    } else {
      sendToDownloadPOPDF();
    }
  }

  closeModalForCompanyAddress = () => {
    this.setState({
      isModalForCompanyAddressVisible: false
    });
  }

  closeModalForVendorAddress = () => {
    this.setState({
      isModalForVendorAddressVisible: false
    });
  }

  handleConfirm = () => {
    const { defaultCompanyAddress, defaultVendorAddress, allowGatedProductList, holdForPictureIdList } = this.state;
    const { createPurchaseOrder, getPurchaseOrderDetails, clearValidatedOrderItems, vendorId, processedFeedItems } = this.props;
    let purchaseOrderItems = [];
    if (allowGatedProductList && allowGatedProductList.length) {
      purchaseOrderItems = processedFeedItems.filter(({ id, sku_status }) => (id !== allowGatedProductList.includes(id) || sku_status === 'OK'));
    } else {
      purchaseOrderItems = processedFeedItems.filter(({ sku_status }) => (sku_status === 'OK'));
    }

    purchaseOrderItems = purchaseOrderItems.map(({ id }) => {
      const hold_for_pictures = holdForPictureIdList.includes(id)
      return { id, hold_for_pictures };
    });

    createPurchaseOrder(purchaseOrderItems, defaultCompanyAddress, defaultVendorAddress, vendorId).then(({ payload }) => {
      const { success } = payload;
      if (success) {
        this.setState({
          showDownloadPDFButton: true
        });

        if (this.state.sendEmail) this.sendPurchaseOrderEmailPDF();
      } else {
        getPurchaseOrderDetails().then(() => {
          this.clearLocalState();
          clearValidatedOrderItems();
        });
      }
    }).catch(() => {
      getPurchaseOrderDetails().then(() => {
        this.clearLocalState();
        clearValidatedOrderItems();
      });
    });
  }

  handleCreateStorageConfirm = () => {
    const { defaultCompanyAddress, defaultVendorAddress } = this.state;
    const { createStoragePurchaseOrder, getPurchaseOrderDetails, clearStoragePOItems, vendorId, storagePurchaseOrders } = this.props;
    let storagePOItems = storagePurchaseOrders;
    storagePOItems = storagePOItems.map(({ poItem: { id } }) => {
      return { id };
    });

    createStoragePurchaseOrder(storagePOItems, defaultCompanyAddress, defaultVendorAddress, vendorId).then(({ payload }) => {
      const { success } = payload;
      if (success) {
        this.setState({
          showDownloadPDFButton: true
        });

        if (this.state.sendEmail) this.sendPurchaseOrderEmailPDF();
      } else {
        getPurchaseOrderDetails().then(() => {
          this.setState({
            isDrawerVisibleForStoragePO: false,
            showDownloadPDFButton: false
          });
          this.gridApi.deselectAll();
          clearStoragePOItems();
        });
      }
    }).catch(() => {
      getPurchaseOrderDetails().then(() => {
        this.setState({
          isDrawerVisibleForStoragePO: false,
          showDownloadPDFButton: false
        });
        this.gridApi.deselectAll();
        clearStoragePOItems();
      });
    });
  }

  selectVendorAddress = (vendorAddressId) => {
    this.setState({
      defaultVendorAddress: vendorAddressId
    });
  }

  selectCompanyAddress = (companyAddressId) => {
    this.setState({
      defaultCompanyAddress: companyAddressId
    });
  }

  createIgnoredItemIdsList = (itemId, node, checked) => {
    let { allowGatedProductList } = this.state;

    const alreadyPresentId = allowGatedProductList.find((id) => id === itemId);
    if (alreadyPresentId) {
      allowGatedProductList = allowGatedProductList.filter((id) => id !== itemId);
    } else {
      allowGatedProductList.push(itemId);
    }
    if (node) {
      this.setState({
        allowGatedProductList,
        childNodeToBeRefreshed: node,
        isChildNodeCheckboxChecked: checked
      });
    } else {
      this.setState({
        allowGatedProductList
      });
    }
  }

  updateHoldForPictureIdList = (itemId) => {
    let { holdForPictureIdList } = this.state;

    const alreadyPresentId = holdForPictureIdList.find((id) => id === itemId);
    if (alreadyPresentId) {
      holdForPictureIdList = holdForPictureIdList.filter((id) => id !== itemId);
    } else {
      holdForPictureIdList.push(itemId);
    }

    this.setState({
      holdForPictureIdList
    });
  }

  showButtonGroups = () => {
    const { appWarehouses } = this.state;
    const { companyAddresses } = this.props;
    return (
      <div style={{ marginBottom: '5px' }}>
        <strong>Ship To:</strong>
        <ButtonGroup style={{ float: 'right', marginRight: '20%' }}>
          <Button
            type={appWarehouses ? 'primary' : ''}
            onClick={() => {
              const warehouse = companyAddresses.filter(({ owner_address }) => (owner_address));
              if (warehouse[0]) {
                this.setState({
                  appWarehouses: true,
                  defaultCompanyAddress: warehouse[0].id
                })
              } else {
                this.setState({ appWarehouses: true, defaultCompanyAddress: null })
              }
            }}
            size='small'
          >
            Sales.Support Prep & Pack Warehouses
          </Button>
          <Button
            type={appWarehouses ? '' : 'primary'}
            onClick={() => {
              let warehouse = companyAddresses.filter(({ owner_address }) => (!owner_address));
              const isDefault = warehouse.filter(({ default_address }) => (default_address))
              warehouse = isDefault.length ? isDefault[0] : warehouse[0];

              if (warehouse) {
                this.setState({
                  appWarehouses: false,
                  defaultCompanyAddress: warehouse.id
                })
              } else {
                this.setState({ appWarehouses: false, defaultCompanyAddress: null })
              }
            }}
            size='small'
          >
            Your Prep & Pack Warehouses
          </Button>
        </ButtonGroup>
      </div>
    )
  }

  renderFeedJobModal = () => {
    const { isFeedModalVisible } = this.state;
    return (
      <FeedJobModal
        {...this.props}
        gridApi={this.gridApi}
        isFeedModalVisible={isFeedModalVisible}
        closeFeedModal={this.closeFeedModal}
      />
    );
  };

  closeFeedModal = () => {
    this.setState({
      isFeedModalVisible: false
    });
  };

  poNameHandler = _.debounce(({ target: { value } }) => {
    const { validatePoCode, vendor, setPoName } = this.props;
    const { id, file_as_po_name } = vendor || {};
    setPoName(value);
    if (vendor) {
      validatePoCode(id, value).then((res) => {
        const { tag, message, success, error } = res || {}
        if (success) {
          this.setState({ tag, poNameErrorMessage: '' });
        } else {
          const { tag, message } = error || {};
          this.setState({ tag, poNameErrorMessage: message })
        }
      })
    }
  }, 1000)

  invoiceNumberHandler = ({ target: { value } }) => {
    const { setInvoiceValue } = this.props;
    if (value.trim() == '' || value == null) {
      this.setState({ is_invoice_number: false })
      notification.error({
        message: 'Validation',
        description: 'Please Enter valid value for Invoice #',
        top: 65
      })
    } else {
      this.setState({ is_invoice_number: true })
      setInvoiceValue(value)
    }
  }

  renderDrawerForOrderConfirmation = () => {
    const { isDrawerVisibleForConfirmation, isChildNodeCheckboxChecked, childNodeToBeRefreshed, allowGatedProductList, showDownloadPDFButton, isModalForVendorAddressVisible, isModalForCompanyAddressVisible, defaultVendorAddress, defaultCompanyAddress, appWarehouses, isDrawerVisibleForStoragePO } = this.state;
    const { companyAddresses, vendorAddresses, fetchingForDrawer, processedFeedItems, getFeedJobs, getPurchaseOrderDetails, clearValidatedOrderItems, clearPendingPoIndex, clearSelectedItems, pendingPoIndex, vendorId, vendor, form, storagePurchaseOrders, clearStoragePOItems } = this.props;
    const { file_as_po_name: po_name } = vendor || {};

    const tableData = processedFeedItems && processedFeedItems.map(({ asin, vendortitle, order_quantity, order_cost, id, sku_status }) => {
      return {
        key: id,
        asin,
        name: (vendortitle && vendortitle.length) ? ((vendortitle.length > 30) ? `${vendortitle.substring(0, 30)} ...` : vendortitle) : 'N/A',
        quantity: order_quantity,
        cost: this.formatAmount(order_cost),
        status: sku_status
      };
    });

    const StoragePOTableData = storagePurchaseOrders && storagePurchaseOrders.map(({ poItem }) => {
      const { asin, vendortitle, order_quantity, order_cost, id, sku_status } = poItem
      return {
        key: id,
        asin,
        name: (vendortitle && vendortitle.length) ? ((vendortitle.length > 30) ? `${vendortitle.substring(0, 30)} ...` : vendortitle) : 'N/A',
        quantity: order_quantity,
        cost: this.formatAmount(order_cost),
        status: sku_status
      };
    });

    let companyAddressList = [];
    let vendorAddressList = [];
    if (companyAddresses && companyAddresses.length) {
      if (appWarehouses) {
        companyAddressList = companyAddresses.filter(({ owner_address }) => (owner_address));
      } else {
        companyAddressList = companyAddresses.filter(({ owner_address }) => (!owner_address));
      }

      companyAddressList = companyAddressList.map(({ id, title, address_line_1, city, state_or_province, zipcode, default_address, owner_address, affiliate_address }) => {
        if (owner_address) {
          return (
            <Option key={id} value={id}>
              <div>{title}</div>
              <div>{address_line_1}</div>
              <div>{city}, {state_or_province} {zipcode}</div>
              <div style={{ fontSize: "13px" }}>(Current turnaround under 72 HRS)</div>
            </Option>
          );
        }

        if (affiliate_address) {
          return (
            <Option key={id} value={id}>
              <div>{title}(Manager)</div>
              <div>{address_line_1}</div>
              <div>{city}, {state_or_province} {zipcode}</div>
            </Option>
          );
        }

        return <Option key={id} value={id}>{default_address ? `${title} (DEFAULT)` : title}</Option>;
      });
    }
    if (vendorAddresses && vendorAddresses.length) {
      vendorAddressList = vendorAddresses.map(({ id, title, default_address }) => {
        return <Option key={id} value={id}>{default_address ? `${title} (DEFAULT)` : title}</Option>;
      });
    }

    return (
      <div>
        <Drawer
          title='Purchase Order Summary'
          width='80%'
          style={{ marginTop: '55px' }}
          closable={fetchingForDrawer ? false : true}
          onClose={() => {
            if (isDrawerVisibleForStoragePO) {
              this.setState({
                isDrawerVisibleForStoragePO: false,
                showDownloadPDFButton: false
              })
              this.gridApi.deselectAll();
              clearStoragePOItems();
              if (storagePurchaseOrders && storagePurchaseOrders.length) {
                (!isEmpty(pendingPoIndex)) && clearPendingPoIndex();
              }
            }
            else {
              this.setState({ tag: 'New PO', poNameErrorMessage: '' })
              this.clearLocalState();
              clearValidatedOrderItems();
              if (processedFeedItems && processedFeedItems.length) {
                (!isEmpty(pendingPoIndex)) && clearPendingPoIndex();
              }
              getFeedJobs(vendorId);
            }
            clearSelectedItems();
            getPurchaseOrderDetails(false);
          }}
          maskClosable={false}
          destroyOnClose={true}
          visible={isDrawerVisibleForConfirmation || isDrawerVisibleForStoragePO}>
          <div id='divForDrawer' style={{ height: '100%' }}>
            <Spin tip='Loading...' spinning={fetchingForDrawer}>
              <div style={{ height: 'calc(100% - 90px)' }}>
                <div style={{ height: '100%' }}>
                  <div style={{ marginBottom: 20 }}>
                    <Row gutter={12}>
                      <Col span={8}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <h5>PO #:</h5>
                          <Tag color={this.state.poNameErrorMessage ? 'red' : 'green'} >{this.state.tag ? this.state.tag : null}</Tag>
                        </div>
                        <Input
                          placeholder="PO #"
                          defaultValue={po_name}
                          onChange={(e) => {
                            e.persist();
                            this.poNameHandler(e)
                          }}
                        />
                      </Col>
                      <Col span={13}>
                        <h5>Invoice #:</h5>
                        <Input
                          placeholder="Invoice #"
                          onChange={this.invoiceNumberHandler}
                        />
                      </Col>
                    </Row>

                  </div>
                  <div style={{ height: 'calc(100% - 80% - 5px)', overflowY: 'auto' }}>
                    <Row>
                      <Col span={8}>
                        <h5>Vendor Ship From:</h5>
                        <Select
                          value={(defaultVendorAddress === -1) ? '' : defaultVendorAddress}
                          getPopupContainer={trigger => trigger.parentNode}
                          optionFilterProp='children'
                          showSearch
                          style={{ width: '80%' }}
                          disabled={(this.state.tag === 'Existing PO' && !this.state.poNameErrorMessage)}
                          onChange={this.selectVendorAddress}>
                          {vendorAddressList}
                        </Select>
                        <Tooltip title='Add a new Vendor Address'>
                          <Button
                            onClick={() => this.setState({ isModalForVendorAddressVisible: true })}
                            style={{ marginLeft: 5 }}
                            type='primary'
                            icon='plus'
                            disabled={this.state.tag === 'Existing PO' && !this.state.poNameErrorMessage}
                          ></Button>
                        </Tooltip>
                      </Col>
                      <Col span={16}>
                        {this.showButtonGroups()}
                        <Select
                          value={(defaultCompanyAddress === -1) ? '' : defaultCompanyAddress}
                          getPopupContainer={trigger => trigger.parentNode}
                          optionFilterProp='children'
                          showSearch
                          style={{ width: '80%' }}
                          disabled={(this.state.tag === 'Existing PO' && !this.state.poNameErrorMessage)}
                          onChange={this.selectCompanyAddress}>
                          {companyAddressList}
                        </Select>
                        {!appWarehouses
                          ? (
                            <Tooltip title='Add a new warehouse Address'>
                              <Button
                                onClick={() => this.setState({ isModalForCompanyAddressVisible: true })}
                                style={{ marginLeft: 5 }}
                                type='primary'
                                icon='plus'
                                disabled={(this.state.tag === 'Existing PO' && !this.state.poNameErrorMessage)}
                              ></Button>
                            </Tooltip>
                          )
                          : null}
                      </Col>
                    </Row>
                  </div>
                  <div style={{ height: '80%' }}>
                    <PurchaseOrdersSummaryGrid
                      clearChildRefreshedRow={this.clearChildRefreshedRow}
                      updateHoldForPictureIdList={(itemId) => this.updateHoldForPictureIdList(itemId)}
                      createIgnoredItemIdsList={(itemId, node, checked) => this.createIgnoredItemIdsList(itemId, node, checked)}
                      childNodeToBeRefreshed={childNodeToBeRefreshed}
                      allowGatedProductList={allowGatedProductList}
                      showDownloadPDFButton={showDownloadPDFButton}
                      isChildNodeCheckboxChecked={isChildNodeCheckboxChecked}
                      tableData={isDrawerVisibleForStoragePO ? StoragePOTableData : tableData}
                      isForStoragePO={isDrawerVisibleForStoragePO}
                    />
                  </div>
                </div>
              </div>
              <div
                style={{
                  height: '90px',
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
                {showDownloadPDFButton &&
                  <Button
                    icon='file-pdf'
                    onClick={this.handleDownloadPDF}
                    style={{ marginRight: '10px' }}>
                    Download Order PDF
                  </Button>
                }
                {showDownloadPDFButton &&
                  <Button
                    type='primary'
                    onClick={() => {
                      const { getPurchaseOrderDetails, clearPendingPoIndex, clearStoragePOItems, vendorId, getFeedJobs, clearValidatedOrderItems } = this.props;
                      if (isDrawerVisibleForStoragePO) {
                        this.setState({
                          isDrawerVisibleForStoragePO: false,
                          showDownloadPDFButton: false
                        })
                        this.gridApi.deselectAll();
                        clearStoragePOItems();
                      }
                      else {
                        this.clearLocalState();
                        clearValidatedOrderItems();
                        getFeedJobs(vendorId);
                      }
                      clearPendingPoIndex();
                      getPurchaseOrderDetails();
                    }}
                    style={{ marginRight: '10px' }}>
                    Close without downloading PDF
                  </Button>
                }
                {(!showDownloadPDFButton) &&
                  this.showConfirmButton()
                }
              </div>
            </Spin>
          </div>
        </Drawer>
        <CompanyAddressForm
          selectCompanyAddress={this.selectCompanyAddress}
          closeModalForCompanyAddress={this.closeModalForCompanyAddress}
          isModalForCompanyAddressVisible={isModalForCompanyAddressVisible}
          {...this.props}
        />
        <VendorAddressForm
          selectVendorAddress={this.selectVendorAddress}
          closeModalForVendorAddress={this.closeModalForVendorAddress}
          isModalForVendorAddressVisible={isModalForVendorAddressVisible}
          {...this.props}
        />
      </div>
    );
  }

  showConfirmButton = () => {
    const { defaultCompanyAddress, defaultVendorAddress, fetching, allowGatedProductList, is_invoice_number, isDrawerVisibleForStoragePO } = this.state;
    const { processedFeedItems, invoice_number, form } = this.props;
    let validator = false;
    if (processedFeedItems.length) {
      const count = processedFeedItems.filter(({ sku_status }) => (sku_status === 'OK')).length;
      if (count === 0 && allowGatedProductList.length === 0 && (invoice_number.trim() == '' || invoice_number == null)) validator = true;
    }

    let title = 'You cannot confirm as all the products are gated. Please select Add gated to PO if you want.'
    // if (!is_invoice_number) {
    //   title = 'Please enter Invoice # first to continue'
    // }

    return (
      <div>
        {
          (!((defaultCompanyAddress && defaultCompanyAddress >= 0) && (defaultVendorAddress && defaultVendorAddress >= 0))) ?
            <div>
              <Checkbox defaultChecked={true} disabled>Send Purchase Order Confirmation Email?</Checkbox>
              <Tooltip placement='leftTop' title='Please specify both shipFrom and shipTo addresses !'>
                <Button
                  style={{ marginRight: '20px' }}
                  type='primary'
                  disabled>
                  Confirm
                </Button>
              </Tooltip>
            </div>
            : (validator) ?
              <div>
                <Checkbox defaultChecked={true} disabled>Send Purchase Order Confirmation Email?</Checkbox>
                <Tooltip placement="leftTop" title={title}>
                  <Button
                    style={{ marginRight: '20px' }}
                    type='primary'
                    disabled>
                    Confirm
                  </Button>
                </Tooltip>
              </div> :
              <div>
                <Checkbox defaultChecked={true} onChange={(e) => { this.setState({ sendEmail: e.target.checked }) }}>Send Purchase Order Confirmation Email?</Checkbox>
                <Tooltip title={this.state.poNameErrorMessage ? "This PO # belongs to different vendor, you can only add to existing PO of same vendor." : ""}>
                  <Button
                    style={{ marginRight: '20px' }}
                    disabled={this.state.poNameErrorMessage}
                    type='primary'
                    loading={fetching}
                    onClick={isDrawerVisibleForStoragePO ? this.handleCreateStorageConfirm : this.handleConfirm}>
                    {fetching ? 'Confirming' : 'Confirm'}
                  </Button>
                </Tooltip>
              </div>
        }
      </div>
    );
  }

  handleRefresh = () => {
    const { selectedItems, clearSelectedItems } = this.props;
    const purchaseOrderItemIds = selectedItems.map(({ poItem }) => poItem.id);
    if (purchaseOrderItemIds && purchaseOrderItemIds.length) {
      const { refreshPurchaseOrderItems } = this.props;
      refreshPurchaseOrderItems(purchaseOrderItemIds).then((purchase_orders) => {
        let updatedData = [];
        const selectedNodes = this.gridApi.getSelectedNodes();

        purchase_orders?.forEach((item) => {
          selectedNodes?.map((row) => {
            if (item.id === row.data.id) {
              row.data = item;
              updatedData.push(row);
            }
          })
        })

        this.gridApi.redrawRows({
          rowNodes: updatedData
        });

        const { isDrawerVisibleForStoragePO } = this.props;
        if (isDrawerVisibleForStoragePO) {
          this.setState({
            isDrawerVisibleForStoragePO: false,
            showDownloadPDFButton: false
          })
          this.gridApi.deselectAll();
        }
        else {
          this.clearLocalState();
        }
        clearSelectedItems();
      });
    } else {
      notification.warning({
        top: 65,
        message: 'REFRESH PO ITEMS',
        description: 'PO items does not exist'
      });
      const { isDrawerVisibleForStoragePO } = this.props;
      if (isDrawerVisibleForStoragePO) {
        this.setState({
          isDrawerVisibleForStoragePO: false,
          showDownloadPDFButton: false
        })
        this.gridApi.deselectAll();
      }
      else {
        this.clearLocalState();
      }
      clearSelectedItems();
    }
  }

  handleDelete = () => {
    const { selectedItems, clearSelectedItems } = this.props;
    const purchaseOrderItemIds = selectedItems.map(({ poItem }) => poItem.id);
    if (purchaseOrderItemIds && purchaseOrderItemIds.length) {
      const { deletePurchaseOrderItems, getPurchaseOrderDetails } = this.props;
      deletePurchaseOrderItems(purchaseOrderItemIds).then(() => {
        getPurchaseOrderDetails().then(() => {
          const { isDrawerVisibleForStoragePO } = this.props;
          if (isDrawerVisibleForStoragePO) {
            this.setState({
              isDrawerVisibleForStoragePO: false,
              showDownloadPDFButton: false
            })
            this.gridApi.deselectAll();
          }
          else {
            this.clearLocalState();
          }
          clearSelectedItems();
        });
      });
    } else {
      notification.warning({
        top: 65,
        message: 'DELETE PO ITEMS',
        description: 'PO items does not exist'
      });
      const { isDrawerVisibleForStoragePO } = this.props;
      if (isDrawerVisibleForStoragePO) {
        this.setState({
          isDrawerVisibleForStoragePO: false,
          showDownloadPDFButton: false
        })
        this.gridApi.deselectAll();
      }
      else {
        this.clearLocalState();
      }
      clearSelectedItems();
    }
  }

  handleSelectedConfirm = () => {
    const { selectedItems, ipiStorageInformation:
      {
        total_standard_storage, used_standard_storage,
        total_oversize_storage, used_oversize_storage,
        total_clothing_storage, used_clothing_storage,
        total_footwear_storage, used_footwear_storage
      } = {}
    } = this.props || {};

    const isInvalid = selectedItems.filter(({ poItem }) => {
      if (!poItem.order_quantity || poItem.order_quantity <= 0 || (!poItem.buyboxprice && !poItem.list_price)) {
        return true;
      }
      return false;
    });

    if (isInvalid.length) {
      notification.error({
        message: 'Please enter valid Order Quantity and Sell Price for selected Products !',
        duration: 10,
        top: 60
      });

      return;
    }

    if (!total_standard_storage && !total_oversize_storage) {
      this.setState({ isFeedModalVisible: true });
      return;
    }

    let orderedStandardQuantity = 0, orderedOversizeQuantity = 0, orderedClothingQuantity = 0, orderedFootwearQuantity = 0;
    selectedItems.forEach(({ poItem: { order_quantity, size_tier } = {} }) => {
      size_tier?.toLowerCase()?.includes('standard') && (orderedStandardQuantity += order_quantity);
      size_tier?.toLowerCase()?.includes('oversize') && (orderedOversizeQuantity += order_quantity);
      size_tier?.toLowerCase()?.includes('clothing') && (orderedClothingQuantity += order_quantity);
      size_tier?.toLowerCase()?.includes('footwear') && (orderedFootwearQuantity += order_quantity);
    });

    let isStandardQuantityExceeds = false, isOversizeQuantityExceeds = false, isClothingQuantityExceeds = false, isFootwearQuantityExceeds = false;
    orderedStandardQuantity !== 0 && (total_standard_storage - used_standard_storage < orderedStandardQuantity) && (isStandardQuantityExceeds = true);
    orderedOversizeQuantity !== 0 && (total_oversize_storage - used_oversize_storage < orderedOversizeQuantity) && (isOversizeQuantityExceeds = true);
    orderedClothingQuantity !== 0 && (total_clothing_storage - used_clothing_storage < orderedClothingQuantity) && (isClothingQuantityExceeds = true);
    orderedFootwearQuantity !== 0 && (total_footwear_storage - used_footwear_storage < orderedFootwearQuantity) && (isFootwearQuantityExceeds = true);

    if ((isStandardQuantityExceeds && total_standard_storage) || (isOversizeQuantityExceeds && total_oversize_storage) || (isClothingQuantityExceeds && total_clothing_storage) || (isFootwearQuantityExceeds && total_footwear_storage)) {

      this.setState(
        {
          shippedQuantityErrors: [
            isStandardQuantityExceeds && {
              storageType: 'Standard',
              maxLimitOverAmazon: total_standard_storage || 0,
              utilizedLimit: used_standard_storage,
              remainingLimit: (total_standard_storage - used_standard_storage) < 0 ? 0 : total_standard_storage - used_standard_storage,
              orderQuantity: orderedStandardQuantity
            },
            isOversizeQuantityExceeds && {
              storageType: 'Oversize',
              maxLimitOverAmazon: total_oversize_storage || 0,
              utilizedLimit: used_oversize_storage,
              remainingLimit: (total_oversize_storage - used_oversize_storage) < 0 ? 0 : total_oversize_storage - used_oversize_storage,
              orderQuantity: orderedOversizeQuantity
            },
            // isClothingQuantityExceeds && {
            //   storageType: 'Clothing',
            //   maxLimitOverAmazon: total_clothing_storage || 0,
            //   utilizedLimit: used_clothing_storage,
            //   remainingLimit: (total_clothing_storage - used_clothing_storage) < 0 ? 0 : total_clothing_storage - used_clothing_storage,
            //   orderQuantity: orderedClothingQuantity
            // },
            // isFootwearQuantityExceeds && {
            //   storageType: 'Footwear',
            //   maxLimitOverAmazon: total_footwear_storage || 0,
            //   utilizedLimit: used_footwear_storage,
            //   remainingLimit: (total_footwear_storage - used_footwear_storage) < 0 ? 0 : total_footwear_storage - used_footwear_storage,
            //   orderQuantity: orderedFootwearQuantity
            // }
          ]
        });

      this.setState({ isShippedQuantityErrorModalVisible: true });
    }
    else {
      this.setState({
        isFeedModalVisible: true
      });
    }
  }

  handleSelectedCreateStorage = () => {
    const { selectedItems, setStoragePurchaseOrders } = this.props;

    const isInvalid = selectedItems.filter(({ poItem }) => {
      if (!poItem.order_quantity || poItem.order_quantity <= 0 || (!poItem.buyboxprice && !poItem.list_price)) {
        return true;
      }
      return false;
    });

    if (isInvalid.length) {
      notification.error({
        message: 'Please enter valid Order Quantity and Sell Price for selected Products !',
        duration: 10,
        top: 60
      });
    }
    else {
      setStoragePurchaseOrders(selectedItems);
      this.setState({ isDrawerVisibleForStoragePO: true });
    }
  }

  handleExportAsXslx = () => {
    const { getExportPurchaseOrderDetails, match } = this.props;
    const { params } = match || {};
    const { id } = params || {};

    getExportPurchaseOrderDetails(id, true)
      .then(({ purchaseOrders }) => {
        if (!purchaseOrders || !purchaseOrders.length) return;

        const columns = this.columnApi
          .getAllDisplayedColumns()
          .map(({ colDef }) => colDef)
          .filter(({ headerName }) => headerName && headerName !== 'Actions');

        exportAsXlsx({
          gridData: purchaseOrders,
          columns,
          sheetName: 'Purchase Orders',
          fileName: `Purchase_Orders_${Date.now()}`
        });
      });
  }

  handleUploadedOrReorders = (uploaded_or_reorders) => {
    const { setUploadedOrReorders, setPageNumber, getPurchaseOrderDetails } = this.props;

    setUploadedOrReorders(uploaded_or_reorders);
    setPageNumber(1);
    getPurchaseOrderDetails();
  }

  handleReOrderSuggestionDays = (reOrderSuggestionDays) => {
    const { setReOrderSuggestionDays, setPageNumber, getPurchaseOrderDetails } = this.props;

    setReOrderSuggestionDays(reOrderSuggestionDays);
    setPageNumber(1);
    getPurchaseOrderDetails();
  }

  viewDrawerForConfirmation = () => {
    this.setState({
      isDrawerVisibleForConfirmation: true
    });
  }

  render() {
    const { selectedItems, ipiStorageInformation:
      {
        total_standard_storage,
        total_oversize_storage,
        total_clothing_storage,
        total_footwear_storage,
        used_standard_storage,
        used_oversize_storage,
        used_clothing_storage,
        used_footwear_storage,
        last_updated_at
      } = {}
    } = this.props || {};
    const { purchaseOrders, pagination, total_records, fetching, vendorName, reOrderSuggestionDays, fetchingIpiStorageInformation, refreshAllPoItems, vendorId } = this.props || {};
    const { isIpiStorageModalVisible, isShippedQuantityErrorModalVisible, shippedQuantityErrors, lastRefreshedAt, isEmailPromptModalVisible } = this.state;

    return (
      <div id="mainDivForPurchaseOrderDetails" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <div style={{ height: '123px', padding: '10px' }}>
          <ScheduledFeedJob
            setDrawerVisibleForConfirmation={this.viewDrawerForConfirmation}
            {...this.props}
          />
        </div>
        <div style={{ height: 'calc(100% - 123px)' }}>
          <PageHeader
            style={{ height: '48px' }}
            title={vendorName}
            extra={[
              <Tooltip key='1' title="Uploaded or Reorders type:">
                <Select
                  defaultValue='Only Uploaded'
                  getPopupContainer={trigger => trigger.parentNode}
                  style={{
                    width: '137px'
                  }}
                  placeholder='Select Uploaded or Reorders type'
                  onChange={this.handleUploadedOrReorders}>
                  <Option value='Only Uploaded'>Only Uploaded</Option>
                  <Option value='Only Reorders'>Only Reorders</Option>
                  <Option value='All'>All</Option>
                </Select>
              </Tooltip>,
              <Tooltip key='2' title="Reorder Suggestion Days:">
                <Select
                  defaultValue={reOrderSuggestionDays}
                  getPopupContainer={trigger => trigger.parentNode}
                  style={{
                    width: '96px'
                  }}
                  placeholder='Select Reorder Suggestion Days'
                  onChange={this.handleReOrderSuggestionDays}>
                  <Option value={15}>15 Days</Option>
                  <Option value={30}>30 Days</Option>
                  <Option value={60}>60 Days</Option>
                  <Option value={90}>90 Days</Option>
                </Select>
              </Tooltip>,
              <Button
                key='3'
                type='danger'
                icon='delete'
                onClick={this.showDeleteConfirm}
                disabled={!(selectedItems.length)}>
                Delete
              </Button>,
              <Button
                key='5'
                type='primary'
                disabled={!(selectedItems.length)}
                onClick={() => this.handleSelectedConfirm()}
                icon='login'>
                Confirm
              </Button>,
              <Button
                key='8'
                type='primary'
                disabled={!(selectedItems.length)}
                onClick={() => this.handleSelectedCreateStorage()}>
                Create Storage Po
              </Button>,
              <Input
                key='6'
                onChange={(e) => { e.persist(); this.setKeywordFilter(e); }}
                placeholder="Search ..."
                style={{ width: 175 }}
                suffix={
                  <Tooltip key='5a' title="Search by ASIN/UPC/Vendor UPC/Vendor title">
                    <Icon type="question-circle" />
                  </Tooltip>
                }
              />,
              <Tooltip
                key='7'
                title='Export as xlsx'>
                <Button
                  onClick={this.handleExportAsXslx}
                  icon='export'
                  type='primary'
                />
              </Tooltip>
            ]}
          />
          <PageHeader
            style={{ height: '40px' }}
            extra={[
              <span style={{ fontSize: 'small' }}>
                <b>Last Refreshed At: </b>
                {lastRefreshedAt ? moment(lastRefreshedAt).format('DD/MM/YYYY, hh:mm:ss') : 'N/A'}
              </span>,
              <Tooltip title={!(purchaseOrders.length) ? 'There are no POs to refresh' : moment().diff(moment(lastRefreshedAt), 'hours') < 2 ? 'You can refresh once in two hours' : ''}>
                <Button
                  key='9'
                  type='primary'
                  onClick={() => this.setState({ isEmailPromptModalVisible: true })}
                  disabled={!(purchaseOrders.length) || moment().diff(moment(lastRefreshedAt), 'hours') < 2}
                  icon='reload'>
                  Refresh All
                </Button>
              </Tooltip>,
              <Button
                key='4'
                type='primary'
                disabled={!(selectedItems.length)}
                onClick={this.handleRefresh}
                icon='reload'>
                Refresh
              </Button>
            ]}
          />
          <p style={{ paddingLeft: 10, marginBottom: 0, fontWeight: 'bold', backgroundColor: 'white' }}>
            TO CONFIRM YOUR PURCHASE ORDER,
            PLEASE SELECT THE SKUS BELOW AND CLICK CONFIRM.
          </p>
          <div style={{ height: 'calc(100% - 54px - 150px)' }}>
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
                  onPaginationChanged={this.handlePaginationChange}
                  onSelectionChanged={this.handleSelectionChange}
                  defaultColDef={defaultColDef}
                  onSortChanged={this.onSortChange}
                  onFilterChanged={this.onFilterChange}
                />
              </div>
            </Spin>
            <div style={{ marginTop: '5px', marginBottom: '1px', height: '23px' }}>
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
            <hr />
            <div style={{ margin: '-11px 8px 3px', padding: '2px 12px', height: '75px' }}>
              <Spin tip='Loading...' spinning={fetchingIpiStorageInformation}>
                <Row>
                  <Col span={5}>
                    <Tag color="#2db7f5" style={{ fontSize: 18, fontWeight: 'bolder', padding: 8, margin: '0px 0px 5px' }}>IPI Storage Limits</Tag>
                  </Col>
                  <Col span={4}>
                    <Statistic
                      title={<div style={{ color: 'turquoise', fontSize: 'medium' }}>Total Standard Storage</div>}
                      prefix={<div style={{ fontSize: 'medium' }}> {used_standard_storage || 0} / {total_standard_storage || 0}</div>}
                      value=' ' />
                  </Col>
                  <Col span={4}>
                    <Statistic
                      title={<div style={{ color: 'turquoise', fontSize: 'medium' }}>Total Oversize Storage</div>}
                      prefix={<div style={{ fontSize: 'medium' }}> {used_oversize_storage || 0} / {total_oversize_storage || 0}</div>}
                      value=' ' />
                  </Col>
                  <Col span={4}>
                    {/* <Statistic
                      title={<div style={{ color: 'turquoise', fontSize: 'medium' }}>Total Clothing Storage</div>}
                      prefix={<div style={{ fontSize: 'medium' }}> {used_clothing_storage || 0} / {total_clothing_storage || 0}</div>}
                      value=' ' /> */}
                  </Col>
                  {/* <Col span={4}>
                  <Statistic
                      title={<div style={{ color: 'turquoise', fontSize: 'medium' }}>Total Footwear Storage</div>}
                      prefix={<div style={{ fontSize: 'medium' }}> {used_footwear_storage || 0} / {total_footwear_storage || 0}</div>}
                      value=' ' />
                  </Col> */}
                  <Col span={4}>
                    <Statistic
                      title={<div style={{ color: 'crimson', fontSize: 'medium' }}>Last Updated At</div>}
                      prefix={<div style={{ fontSize: 'medium' }}>{last_updated_at ? moment(last_updated_at).format('YYYY-MM-DD, hh:mm:ss') : 'N/A'}</div>}
                      value=' ' />
                  </Col>
                  <Col span={2}>
                    <Tooltip title="Edit IPI Storage Limits">
                      <Button icon='edit' type='primary' disabled={fetchingIpiStorageInformation} onClick={() => this.setState({ isIpiStorageModalVisible: true })}>Edit</Button>
                    </Tooltip>
                  </Col>
                </Row>
              </Spin>
            </div>

            {this.renderDrawerForOrderConfirmation()}
            {this.renderFeedJobModal()}

            <IpiStorageInfoModal
              openIpiStorageModal={isIpiStorageModalVisible}
              closeIpiStorageModal={() => this.setState({ isIpiStorageModalVisible: false })}
              {...this.props}
            />

            <ShippedQuantityErrorModal
              openShippedQuantityErrorModal={isShippedQuantityErrorModalVisible}
              closeShippedQuantityErrorModal={() => this.setState({ isShippedQuantityErrorModalVisible: false })}
              errorList={shippedQuantityErrors}
              {...this.props}
              continuePOConfirmation={() => this.setState({ isShippedQuantityErrorModalVisible: false, isFeedModalVisible: true })}
            />

            <EmailPromptModal
              isModalVisible={isEmailPromptModalVisible}
              closeModal={() => this.setState({ isEmailPromptModalVisible: false })}
              attachEmails={(emails) => {
                refreshAllPoItems({ vendorId, emails }).then((last_refreshed_at) => {
                  last_refreshed_at && this.setState({ lastRefreshedAt: last_refreshed_at, isEmailPromptModalVisible: false });
                });
              }}
              {...this.props}
            />

          </div>
        </div>
      </div>
    );
  }
}

export default Grid;
