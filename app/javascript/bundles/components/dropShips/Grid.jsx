import React, { useEffect, useState } from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Icon, Spin, Pagination, PageHeader, Row, Col, Button, Tag, Tooltip, Input, Select, Modal, Switch, Typography } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import DimensionsModal from './DimensionsModal.jsx';

const { Text } = Typography;
const { Option } = Select;
const { confirm } = Modal;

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

let gridApi;
let columnApi;

const Grid = (props) => {
  const { dropShipGrid, getDropShips, updateDimensions } = props;
  const { pagination, total_records, dropShips, fetching } = dropShipGrid;
  const [openDimensionModal, setOpenDimensionModal] = useState(false);
  const [selectedNode, setSelectedNode] = useState({});
  const [dimensionsSwitch, setDimensionsSwitch] = useState(false);

  useEffect(() => {
    getDropShips();
  }, []);

  const formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }
  
  const refreshGrid = (props) => {
    const { getDropShips } = props;
    getDropShips();
  }
  
  const onPageSizeChange = (current, pageSize, props) => {
    const { setPageNumber, setPageSize, getDropShips } = props;
    setPageNumber(1);
    setPageSize(pageSize);
    getDropShips();
  }
  
  const onPageChange = (pageNumber, props) => {
    const { getDropShips, setPageNumber } = props;
    setPageNumber(pageNumber);
    getDropShips();
  }
  
  const defaultColDef = {
    resizable: true,
    sortable: false
  }
  
  const dropShipSetter = (params, props) => {
    const { updateDropShip } = props;
    let { newValue, oldValue, node, column } = params;
    let isValueChanged = false;
    if (newValue) {
      newValue = parseInt(newValue);
      oldValue = parseInt(oldValue);
      if (newValue > 0 && newValue !== oldValue) {
        confirm({
          title: 'Are you sure you want to update this Bundle Quantity?',
          okText: 'Yes',
          cancelText: 'No',
          onOk() {
            isValueChanged = true;
  
            const { colDef } = column;
            const { headerName, field } = colDef
            const { id } = params.data;
            updateDropShip({
              id,
              field,
              columnName: headerName,
              value: newValue
            }).then(({ payload }) => {
              if (payload) {
                const { bundle_quantity } = payload
                node.data.bundle_quantity = bundle_quantity;
                gridApi.redrawRows({
                  rowNodes: [node]
                });
              }
            });
          }
        });
      }
    }
    return isValueChanged;
  }
  
  const gridReady = (params) => {
    window.grid = params;
    gridApi = params.api;
    columnApi = params.columnApi;
  }
  
  const handleProcessStatusFilter = (props, status) => {
    const { setProcessStatusFilter, setPageNumber, getDropShips } = props;
  
    setProcessStatusFilter(status);
    setPageNumber(1);
    getDropShips();
  };
  
  const handleTwoStepStatusChange = ( value, params, props) => {
    let { node, column } = params;
    const { updateDropShip } = props;
    const { colDef } = column;
    const { headerName, field } = colDef
    const { id } = params.data;
    updateDropShip({
      id,
      field,
      columnName: headerName,
      value
    }).then(({ payload }) => {
      if (payload) {
        const { is_two_step_shipping } = payload
        node.data.is_two_step_shipping = is_two_step_shipping;
        gridApi.redrawRows({
          rowNodes: [node]
        });
      }
    })
  }
  
  const getColumnDefinitions = (props) => {
    return [
      {
        headerName: '',
        field: '',
        menuTabs: [],
        pinned: true,
        width: 40,
        checkboxSelection: true,
        headerCheckboxSelection: true
      }, {
        headerName: 'Site Name',
        field: 'site_name',
        width: 140,
        cellRenderer: ({ value }) => {
          if (value) {
            return value;
          }
          return 'N/A';
        }
      }, {
        headerName: 'Identifier',
        children: [
          {
            headerName: 'Site',
            field: 'site_identifier',
            width: 160,
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
          },
          {
            headerName: 'Amazon',
            field: 'amazon_identifier',
            width: 160,
            cellRenderer: ({ value }) => {
              if (value) {
                return value;
              }
              return 'N/A';
            }
          }
        ]
      }, {
        headerName: 'Process Status',
        field: 'process_status',
        width: 130,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {
                value ?
                  <Tag color={
                    value === 'Added' ? '#2B3BFF' :
                      (value === 'Done' ? '#00A32C' : '#EE3E3E')}>
                    {value === 'Added' ? 'Processing' : value}
                  </Tag> : 'N/A'
              }
            </div>
          );
        }
      }, {
        headerName: 'Current',
        children: [
          {
            headerName: 'Price',
            field: 'current_price',
            width: 90,
            cellRenderer: ({ value }) => formatAmount(value)
          },
          {
            headerName: 'Bundle Quantity',
            field: 'bundle_quantity',
            width: 140,
            editable: true,
            cellRendererFramework: ({ value }) => {
              if (value) {
                value = parseInt(value)
              }
              return (
                <div>
                  <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px', marginRight: 10 }} />
                  {(value && value > 0) ? value : 'N/A'}
                </div>
              );
            },
            valueSetter: (params) => dropShipSetter(params, props)
          },
          {
            headerName: 'Quantity',
            field: 'current_quantity',
            width: 100,
            cellRenderer: ({ value }) => {
              if (value || value === 0) {
                return value;
              }
              return 'N/A';
            }
          }
        ]
      }, {
        headerName: 'Error Message',
        field: 'error_message',
        width: 180,
        cellRendererFramework: ({ value }) => {
          if (value) {
            return (
              <Tooltip placement="topLeft" title={value}>
                {value}
              </Tooltip>
            );
          }
          return <div>N/A</div>;
        }
      }, {
        headerName: 'Last Updated At',
        field: 'last_updated_at',
        width: 150,
        cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
      }, {
        headerName: 'Updated on Amazon At',
        field: 'updated_on_amazon_at',
        width: 170,
        pinned: 'right',
        cellRenderer: ({ value }) => (value ? moment(value).format('MMM, DD YYYY hh:mm:ss A') : 'N/A')
      }, {
        headerName: 'Website Fetched At',
        field: 'website_fetched_at',
        width: 170,
        pinned: 'right',
        cellRenderer: ({ value }) => (value ? moment(value).format('MMM, DD YYYY hh:mm:ss A') : 'N/A')
      }, {
        headerName: 'Two Step Shipping',
        field: 'is_two_step_shipping',
        width: 150,
        pinned: 'right',
        cellRendererFramework: (params) => {
          const { value, data } = params;
          const { packagewidth, packagelength, packageheight, packageweight } = data?.dimensions || {};
          const dimensions_exist = packagewidth || packagelength || packageheight || packageweight ? true : false;
          return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: 'center', marginTop: '3px' }}>
              <Tooltip title={!dimensions_exist ? "Please Add Dimensions to Enable Two Step Shipping" : ""}>
                <Switch
                  key="2"
                  checkedChildren="Enable"
                  unCheckedChildren="Disable"
                  checked={value}
                  style={{ marginRight: '10px' }}
                  onChange={(value) => handleTwoStepStatusChange(value, params, props)}
                  disabled={!dimensions_exist}
                />
              </Tooltip>
            </div>
          );
        }
      }, {
        headerName: 'Actions',
        width: 120,
        pinned: 'right',
        cellRendererFramework: ({ data }) => {
          const { id, dimensions } = data;
          const { packagewidth, packagelength, packageheight, packageweight } = dimensions || {};
          const dimensions_exist = packagewidth || packagelength || packageheight || packageweight ? true : false;
          return (
            <div style={{display: "flex", alignItems: "center", justifyContent: 'space-around'}}>
              <Button onClick={() => handleDeleteDropShip(id, props)} size='small' icon='delete' type='danger' />
              <Tooltip title={dimensions ? !dimensions_exist ? 'Please Add Dimensions' : "Edit Dimensions" : "Product doesn’t exist in inventory"}>
                <Button
                  size="small"
                  icon="edit"
                  style={!dimensions_exist ? { color: "red" } : {}}
                  type={!dimensions_exist ? "danger" : "default"}
                  onClick={() => openDimensionsModal(data)}
                  disabled={!dimensions}
                />
              </Tooltip>
            </div>
            
          );
        }
      }
    ];
  };
  
  const handleDeleteDropShip = (id, props) => {
    confirm({
      title: 'Are you sure you want to delete this Drop ship?',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      onOk() {
        const { deleteDropShip, getDropShips } = props;
        deleteDropShip(id).then(() => {
          getDropShips();
        });
      }
    });
  };
  
  const setKeywordFilter = _.debounce(function (event, props) {
    const { setKeywordFilter, setPageNumber, getDropShips } = props;
    const keyword = event.target.value;
  
    setKeywordFilter(keyword);
    setPageNumber(1);
    getDropShips();
  }, 500);
  
  const openDimensionsModal = (node) => {
    setOpenDimensionModal(true);
    setSelectedNode(node);
  }
  
  const closeDimensionsModal = () => {
    setOpenDimensionModal(false);
    setSelectedNode(null);
  }

  const handleDimensionsChange = (reqData) => {
    updateDimensions(reqData).then(() => {
      getDropShips();
    })
  }

  const toggleMissingDimensionsSkus = (value) => {
    const { setMissingDimensionsFilter, setPageNumber, getDropShips, setKeywordFilter } = props;
    setDimensionsSwitch(value);
    if(value) {
      setPageNumber(1);
      setMissingDimensionsFilter(value);
    } else {
      setPageNumber(1);
      setMissingDimensionsFilter(false);
    }
    getDropShips();
  }


  return (
    <div style={{ height: '100%', marginLeft: '-22px', marginRight: '-24px' }}>
      <PageHeader
        style={{ height: '54px' }}
        extra={[
          <Row >
            <div style={{ display: 'flex', alignItems: 'center', marginRight: '15px' }}>
              <Text key='1' style={{ marginRight: 20, fontWeight: '800', fontSize: '15px' }}>Missing Dimensions</Text>
              <Switch key='2' style={{ marginRight: 5 }} defaultChecked={dimensionsSwitch} onChange={(value) => toggleMissingDimensionsSkus(value)}  />
            </div>
            <Select
              key='statusFilter'
              allowClear
              placeholder='Select Process Status'
              getPopupContainer={trigger => trigger.parentNode}
              style={{ marginRight: 5, width: 180 }}
              onChange={(status) => handleProcessStatusFilter(props, status)}
            >
              <Option value='Added'>Added</Option>
              <Option value='Done'>Done</Option>
              <Option value='Error'>Error</Option>
            </Select>
            <Input
              key='keyword'
              placeholder='Search by Site/Amazon Identifier'
              style={{ width: 232 }}
              onChange={(e) => {
                e.persist();
                setKeywordFilter(e, props);
              }}
            />
          </Row>
        ]}
      />
      <div style={{ height: 'calc(100% - 81px)' }}>
        <div id='mainDivForDropShipsGrid' style={{ height: 'calc(100%)' }}>
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: '100%', padding: '0 23px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={gridReady}
                rowSelection='multiple'
                deltaRowDataMode={true}
                animateRows={true}
                columnDefs={getColumnDefinitions(props)}
                rowData={dropShips}
                rowHeight={30}
                enableCellTextSelection={true}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                sideBar={sideBar}
                defaultColDef={defaultColDef}
              />
            </div>
          </Spin>
        </div>
        <div style={{ marginTop: '2px', marginBottom: '3px', height: '28px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                disabled={fetching}
                style={{ float: 'right' }}
                current={pagination.pageNumber}
                defaultPageSize={pagination.pageSize}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={(current, pageSize) => onPageSizeChange(current, pageSize, props)}
                showQuickJumper
                total={total_records}
                onChange={(pageNumber) => onPageChange(pageNumber, props)}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={() => refreshGrid(props)} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
      <DimensionsModal
        openDimensionModal={openDimensionModal}
        selectedNode={selectedNode}
        close={closeDimensionsModal}
        handleDimensionsChange={handleDimensionsChange}
      />
    </div>
  );
};

export default Grid;
