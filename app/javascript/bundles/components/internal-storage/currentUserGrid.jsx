import React from "react";
import { Tooltip, Spin, Row, Col, Tag, Select, PageHeader, Input, Icon, Pagination, Button, Modal, notification } from 'antd';
import { AgGridReact } from "ag-grid-react";
import { isEmpty } from 'lodash';

import AddToWorkOrderModal from './AddToWorkOrderModal';
import RelabelModal from './RelabelModal';

const { confirm } = Modal;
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
    isModalForPoVisible: false,
    isModalForReListVisible: false
  }

  componentDidMount() {
    const { currentUser, getCurrentUserLocationsItems, getUserLocations } = this.props;
    getCurrentUserLocationsItems();
    getUserLocations(currentUser.id);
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
      headerName: "Location",
      field: "location",
      width: 190,
      cellRenderer: ({ value }) => {
        const { pallet, row } = value || {};
        if (pallet && row) {
          return `${row}${pallet}`;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Stored Item',
      children: [
        {
          headerName: 'Asin',
          field: 'stored_item.asin',
          width: 120,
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
      headerName: 'Title',
      field: 'stored_item.seller_sku.item_name',
      width: 250,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'SKU',
      field: 'stored_item.seller_sku.sku',
      width: 170,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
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
          headerName: 'Staging',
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
                  <Tag color={value === 'Pending' ? '#FF7F21' : (value === 'Completed' ? '#4DC300': '#FF5555')}>{value}</Tag> 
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
      headerName: 'Actions',
      field: 'actions',
      width: 180,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { node, data } = params;
        const { sellable_quantity, staging_quantity, relist_status } = data || {};
        return (
          <div>
            <Tooltip title='Add to Work Order'>
              <Button
                style={{ marginRight: 5 }}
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

            <Tooltip title='Add to PO'>
              <Button
                size='small'
                onClick={() => {
                  nodeToBeUpdated = node;
                  this.setState({
                    isModalForPoVisible: true,
                    selectedRow: data,
                    quantityForPO: (sellable_quantity - staging_quantity)
                  });
                }}>
                <Icon type="shopping" />
              </Button>
            </Tooltip>

            <Button
              style={{ marginLeft: 5 }}
              disabled={
                ['Completed', 'Pending', 'Error'].includes(relist_status)
              }
              size='small'
              onClick={() => {
                nodeToBeUpdated = node;
                this.showModalForReList(data)
              }}
              icon='retweet'>
              Relabel
            </Button>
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
    const { getCurrentUserLocationsItems,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getCurrentUserLocationsItems();
  }

  clearLocalState = () => {
    this.setState({
      isModalForPoVisible: false,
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

  addItemToPo = (locationItemId, quantity) => {
    const { addItemForPO } = this.props;
    const { selectedRow, quantityForPO } = this.state;
    const { sellable_quantity } = selectedRow;
    if (locationItemId){
      if (quantityForPO <= sellable_quantity) {
        addItemForPO(locationItemId, quantity).then(() => {
          this.clearLocalState();
        });
      } else {
        notification.warning({
          message: 'ADD TO PO',
          description: 'Entered quantity must be not greater than sellable quantity !',
          top: 65
        });
        this.clearLocalState();
      }
    } else {
      notification.warning({
        message: 'ADD TO PO',
        description: 'LocationItemID does not exist',
        top: 65
      });
      this.clearLocalState();
    }
  }

  renderModalForPO = () => {
    const { selectedRow, isModalForPoVisible, quantityForPO } = this.state;
    const { currentUserInternalStorage } = this.props;
    const { fetching } = currentUserInternalStorage;
    const { id } = selectedRow || {};
    return (
      <div>
        <Modal
          title='Add item to PO'
          visible={isModalForPoVisible}
          closable={false}
          destroyOnClose={true}
          onOk={() => this.addItemToPo(id, quantityForPO)}
          okText={fetching ? 'Adding item for PO' : 'Add'}
          okButtonProps={(quantityForPO > 0 && quantityForPO.toString().length) ? { loading: fetching, disabled: false } : {disabled: true}}
          onCancel={() => this.clearLocalState()}
          maskClosable={false}>
            <Input 
            addonBefore='Quantity'
            value={quantityForPO}
            onChange={({target}) => this.setState({quantityForPO: target.value.trim()})}/>
        </Modal>
      </div>
    );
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

  render() {
    const { currentUserInternalStorage } = this.props;
    const { totalRecords, locationsItems, locations, fetching, pagination } = currentUserInternalStorage;
    let locationsList = [];
    if (locations && locations.length) {
      locationsList = locations.map(({id, pallet, row}) => {
        return <Option key={id}>{`${row}${pallet}`}</Option>;
      });
    }
    return (
      <div id='mainDivForCurrentUserInternalStorage' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Internal Storage'
          extra={[
            <Select
              key='1'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '200px', marginRight: 5 }}
              placeholder='Search by Locations'
              onChange={this.selectLocation}>
                {locationsList}
            </Select>,
            <Input key='2' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search by ASIN/SKU/TITLE" style={{ width: 250 }} />,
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
        {this.renderModalForPO()}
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
