import React from "react";
import { Tooltip, Spin, Row, Col, Tag, Select, PageHeader, Input, Icon, Pagination, Button, Modal, notification, Checkbox } from 'antd';
import { AgGridReact } from "ag-grid-react";
import _, { isEmpty } from 'lodash';

import AddToWorkOrderModal from './AddToWorkOrderModal.jsx';
import RelabelModal from './RelabelModal.jsx';
import { exportAsXlsx } from '../../actions/utils/export';
import SuperSelect from '../customComponents/SuperSelect.jsx';
import moment from "moment";

const { confirm } = Modal;
const { Group } = Input;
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


let nodeToBeUpdated;
class Grid extends React.Component {
  state = {
    quantityForPO: -1,
    selectedRow: {},
    isModalForReListVisible: false,
  }

  componentDidMount() {
    const { getCurrentUserLocationsItems, getUserLocations, getWarehouses } = this.props;
    getCurrentUserLocationsItems();
    getUserLocations();
    getWarehouses();
  }

  componentDidUpdate() {
    const { currentUserInternalStorage } = this.props;
    const { fetching, locationsItems, updatedLocationItem } = currentUserInternalStorage;
    if (!fetching && this.gridApi) {
      if (locationsItems && locationsItems.length > 0) {
        if (nodeToBeUpdated && updatedLocationItem && (!(isEmpty(updatedLocationItem)))) {
          nodeToBeUpdated.data = updatedLocationItem;
          this.gridApi.redrawRows({
            rowNodes: [nodeToBeUpdated]
          });

          nodeToBeUpdated = undefined;
          const { clearUpdatedLocationItem } = this.props;
          clearUpdatedLocationItem();
        }
      }
    }
  }

  columnDefinitions = [
    {
      headerName: "Warehouse",
      field: "location.warehouse.name",
      width: 170,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: "Location",
      field: "location",
      width: 100,
      cellRenderer: ({ value }) => {
        const { pallet, row } = value || {};
        if (pallet && row) {
          return `${row}${pallet}`;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Vendor',
      field: 'stored_item.vendor_obj.name',
      width: 120,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Stored Item',
      children: [
        {
          headerName: 'Asin',
          field: 'stored_item.asin',
          width: 110,
          cellRenderer: ({ value }) => (value || 'N/A')
        }, {
          headerName: 'UPC',
          field: 'stored_item.vendorasin.upc',
          width: 120,
          cellRenderer: ({ value }) => (value || 'N/A')
        }
      ]
    },
    {
      headerName: 'Title',
      field: 'stored_item.seller_sku.item_name',
      width: 200,
      cellRenderer: ({ value, data }) => {
        const { stored_item } = data || {};
        const { vendorasin, vendortitle } = stored_item || {};
        const { name } = vendorasin || {};
        return name || value || vendortitle || 'N/A';
      }
    },
    {
      headerName: 'SKU',
      field: 'stored_item.seller_sku.sku',
      width: 170,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Gated Status',
      field: 'stored_item.seller_sku.sku_status',
      width: 170,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Sellable',
          field: 'sellable_quantity',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value === 0) {
              return value;
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Unsellable',
          field: 'unsellable_quantity',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value === 0) {
              return value;
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Reserved',
          field: 'staging_quantity',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value === 0) {
              return value;
            }
            return 'N/A';
          }
        }
      ]
    },
    {
      headerName: 'ReLabel',
      children: [
        {
          headerName: 'SKU',
          field: 'relist_sku',
          width: 130,
          cellRenderer: ({ value }) => {
            return value && value.length ? value : 'N/A';
          }
        },
        {
          headerName: 'Asin',
          field: 'relist_asin',
          width: 110,
          cellRenderer: ({ value }) => {
            return value && value.length ? value : 'N/A';
          }
        }, {
          headerName: 'Status',
          field: 'relist_status',
          width: 100,
          cellRendererFramework: ({ value }) => {
            return (
              <div>
                {value ?
                  <Tag color={value === 'Pending' ? '#FF7F21' : (value === 'Completed' ? '#4DC300' : '#FF5555')}>{value}</Tag>
                  : 'N/A'
                }
              </div>
            );
          }
        }, {
          headerName: 'Message',
          field: 'relist_message',
          width: 110,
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
      headerName: 'Created At',
      field: 'created_at',
      width: 170,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL HH:mm') : 'N/A')
    },
    {
      headerName: 'Actions',
      field: 'actions',
      width: 140,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { node, data } = params;
        const { relist_status, outbound_shipment_id, stored_item } = data || {};
        const { seller_sku } = stored_item || {};
        const { sku_status, stranded } = seller_sku || {};

        const showAddToWorkOrderButton = () => {
          if (['Pending'].includes(relist_status) || outbound_shipment_id || !(seller_sku) || sku_status !== 'OK' || stranded === true) {
            let tooltip = 'Re labeling is still in progress';
            if (outbound_shipment_id) {
              tooltip = 'It is already exist in Work Order';
            } else if (!(stored_item && stored_item.seller_sku)) {
              tooltip = 'Relabel first as no SKU attached';
            } else if (sku_status !== 'OK' || stranded === true) {
              tooltip = 'Product is still Gated';
            }

            return (
              <Tooltip title={tooltip}>
                <Button
                  disabled={true}
                  size='small'
                  icon='inbox'>
                </Button>
              </Tooltip>
            );
          }

          return (
            <Tooltip title='Add to Work Order'>
              <Button
                size='small'
                icon='inbox'
                onClick={() => {
                  nodeToBeUpdated = node;
                  this.setState({
                    isAddToWorkOrderOpen: true,
                    selectedRow: data
                  });
                }}>
              </Button>
            </Tooltip>
          );
        }

        const showRelabelButton = () => {
          if (['Pending', 'Completed'].includes(relist_status) || outbound_shipment_id) {
            let tooltip = 'Re labeling is still in progress';
            if (outbound_shipment_id) {
              tooltip = `You can't as it exist over Work Order`;
            } else if (relist_status === 'Completed') {
              tooltip = 'You already relabelled the product.';
            }

            return (
              <Tooltip title={tooltip}>
                <Button
                  disabled={true}
                  size='small'
                  icon='retweet'>
                  Relabel
                </Button>
              </Tooltip>
            );
          }

          return (
            <Button
              size='small'
              onClick={() => {
                nodeToBeUpdated = node;
                this.showModalForReList(data)
              }}
              icon='retweet'>
              Relabel
            </Button>
          );
        }

        return (
          <div>
            <Group compact>
              {showAddToWorkOrderButton()}
              {showRelabelButton()}
            </Group>
          </div>
        );
      }
    }
  ];

  handleCloseAddToWorkOrder = () => {
    this.setState({ isAddToWorkOrderOpen: false });
  }

  onAddToWorkOrder = ({ locationItem }) => {
    if (nodeToBeUpdated) {
      nodeToBeUpdated.data = locationItem;
      this.gridApi.redrawRows({
        rowNodes: [nodeToBeUpdated]
      });
    }
  }

  showModalForReList = (selectedRow) => {
    this.setState({
      isModalForReListVisible: true,
      selectedRow
    });
  };

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getCurrentUserLocationsItems } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getCurrentUserLocationsItems();
  }

  onPageChange = (pageNumber) => {
    const { getCurrentUserLocationsItems, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getCurrentUserLocationsItems();
  }

  clearLocalState = () => {
    const { getCurrentUserLocationsItems, clearRelistSKU } = this.props;
    getCurrentUserLocationsItems();
    clearRelistSKU();

    this.setState({
      quantityForPO: -1,
      selectedRow: {},
      isModalForReListVisible: false
    });
  }

  refreshGrid = () => {
    const { getCurrentUserLocationsItems } = this.props;
    getCurrentUserLocationsItems();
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


  selectLocation = (locationId) => {
    const { setLocationFilter, setPageNumber, getCurrentUserLocationsItems } = this.props;
    setLocationFilter(Number(locationId));
    setPageNumber(1);
    getCurrentUserLocationsItems();
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getCurrentUserLocationsItems } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getCurrentUserLocationsItems();
  }, 500)

  setWarehouseFilter = (value) => {
    const { setFilter, setPageNumber, getCurrentUserLocationsItems } = this.props;
    setFilter({ field: 'warehouse_id', value });
    setPageNumber(1);
    getCurrentUserLocationsItems();
  }

  handleExportAsXslx = () => {
    const { getExportProducts } = this.props;
    getExportProducts().then(({ products }) => {
      if (!products || !products.length) return;

      const columns = this.columnApi
        .getAllDisplayedColumns()
        .map(({ colDef }) => colDef)
        .filter(({ headerName }) => headerName && headerName !== 'Actions');

      exportAsXlsx({
        gridData: products,
        columns,
        sheetName: 'Products',
        fileName: `Products_${Date.now()}`,
      })
    })
  }

  selectVendorFilter = (vendorId) => {
    const { setFilter, getCurrentUserLocationsItems } = this.props;

    setFilter({ field: 'vendor_id', operator: '=', value: vendorId });
    getCurrentUserLocationsItems();
  }

  checkStateHandler = ({ target: { checked } }) => {
    const { setFilter, getCurrentUserLocationsItems } = this.props;

    setFilter({ field: 'gated', operator: '=', value: checked });
    getCurrentUserLocationsItems();
  }

  render() {
    const { currentUserInternalStorage } = this.props;
    const { totalRecords, locationsItems, locations, fetching, pagination, warehouses = [], vendors } = currentUserInternalStorage;
    let locationsList = [];
    let vendorNameList = [];
    if (locations && locations.length) {
      locationsList = locations.map(({ id, pallet, row }) => {
        return <Option key={id}>{`${row}${pallet}`}</Option>;
      });
    }

    if (vendors && vendors.length) {
      vendorNameList = vendors.map(({ id, name }) => {
        return <Option key={id}>{`${name}`}</Option>
      })
    }

    const warehousesOptions = warehouses.map(({ warehouse_id, name }) => <Option key={warehouse_id}>{name}</Option>);
    return (
      <div id='mainDivForCurrentUserInternalStorage' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Internal Storage'
          extra={[
            <Checkbox
              style={{ marginRight: '3px' }}
              key="checkbox"
              onClick={this.checkStateHandler}
            >
              Gated
            </Checkbox>,
            <Select
              key='dropdowm-warehouse'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '180px', marginRight: '5px' }}
              placeholder='Search by Warehouse'
              getPopupContainer={trigger => trigger.parentNode}
              onChange={this.setWarehouseFilter}>
              {warehousesOptions}
            </Select>,
            <Select
              key='1'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '170px', marginRight: 5 }}
              placeholder='Search by Locations'
              getPopupContainer={trigger => trigger.parentNode}
              onChange={this.selectLocation}>
              {locationsList}
            </Select>,
            <SuperSelect
              key="super select"
              loading={fetching}
              showSearch
              optionFilterProp='children'
              maxTagCount={1}
              maxTagTextLength={6}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '170px', marginRight: 3 }}
              placeholder="Search by Vendors"
              onChange={this.selectVendorFilter}
              notFoundContent={
                <div style={{ textAlign: 'center' }}>
                  Not Found
                </div>
              }
            >
              {vendorNameList}
            </SuperSelect>,
            <Input
              suffix={
                <Tooltip title="ASIN/SKU/TITLE">
                  <Icon type="question-circle" />
                </Tooltip>
              }
              key='2'
              onChange={(e) => { e.persist(); this.setKeywordFilter(e); }}
              placeholder="Search"
              style={{ width: 160 }}
            />,
            <Tooltip title="Export as xlsx">
              <Button
                style={{ marginLeft: '3px' }}
                type="primary"
                icon="export"
                onClick={this.handleExportAsXslx}
              />
            </Tooltip>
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
              columnDefs={this.columnDefinitions}
              rowData={locationsItems}
              rowHeight={30}
              enableCellTextSelection={true}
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
                total={totalRecords}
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

        <AddToWorkOrderModal
          {...this.state}
          {...this.props}
          {...currentUserInternalStorage}
          onClose={this.handleCloseAddToWorkOrder}
          onAddToWorkOrder={this.onAddToWorkOrder}
        />

        <RelabelModal
          {...this.state}
          {...this.props}
          {...currentUserInternalStorage}
          onClose={this.clearLocalState}
        />
      </div>
    );
  }
}

export default Grid;
