import React from 'react';
import { Input, Tooltip, PageHeader, Modal, Drawer, Spin, Button, Pagination, Card, Row, Col, Icon, Tag, Popconfirm } from 'antd';
import { AgGridReact } from 'ag-grid-react';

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

class Listing extends React.Component {
  state = {
    showSyncSpin: false
  }

  componentDidMount() {
    this.props.isDataSynced()
      .then(() => {
        if (this.props.Setting.dataSynced === true) {
          this.props.getStrategies();
        } else if (this.props.Setting.dataSynced === false) {
          this.setState({ showSyncSpin: true });
        }
      });
  }

  gridReady = (params) => {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  getCompetitionTypeText = (value) => {
    if (value === 'onlyLowest') return 'Only Lowest';
    if (value === 'onlyBuyBox') return 'Only Buy Box';
    if (value === 'binarySearch') return 'Machine Learning I';
    if (value === 'algVersionII') return 'Machine Learning II';
  }

  columnDefinitions = [
    {
      headerName: 'Name',
      field: 'name',
      filter: true,
      width: 250,
      cellRenderer: ({ value }) => value
    },
    {
      headerName: 'Competition Type',
      field: 'competitionType',
      filter: true,
      width: 170,
      cellRenderer: ({ value }) => this.getCompetitionTypeText(value)
    },
    {
      headerName: 'Type',
      width: 150,
      cellRendererFramework: ({ data }) => {
        return <Tag color={data.userId ? 'red' : 'blue'}>{!data.userId ? 'Built in Strategy' : 'User Strategy'}</Tag>
      }
    },
    {
      headerName: 'No of Assigned Products',
      field: 'assignedProducts',
      filter: true,
      width: 200,
      cellRenderer: ({ value }) => value
    },
    {
      headerName: 'Min./Max.',
      children: [
        {
          headerName: 'Profit Type',
          field: 'minMaxPricing.profitType',
          width: 120,
          cellRenderer: ({ value }) => value
            .replace('manualPricing', 'Manual Pricing')
            .replace('fixedProfit', 'Fixed Profit')
            .replace('profitMargin', 'Profit Margin')
            .replace('roiPercentage', 'ROI Percentage')
            || 'N/A'
        },
        {
          headerName: 'Min.',
          field: 'minMaxPricing.minimumProfit',
          width: 90,
          cellRenderer: ({ value, data }) => `${value || 'N/A'}${data?.minMaxPricing?.operator ?? ''}`
        },
        {
          headerName: 'Max.',
          field: 'minMaxPricing.maximumProfit',
          width: 90,
          cellRenderer: ({ value, data }) => `${value || 'N/A'}${data?.minMaxPricing?.operator ?? ''}`
        },
        {
          headerName: 'Fixed Fee',
          field: 'minMaxPricing.fixedFee',
          width: 100,
          cellRenderer: ({ value }) => value || 'N/A'
        }
      ]
    },
    {
      headerName: "Actions",
      width: 170,
      pinned: 'right',
      cellRendererFramework: ({ data }) => {
        const { _id, userId, commonStrategy } = data;
        const { assignToDefault, currentUser, getStrategies } = this.props;

        return (
          <div style={{ textAlign: 'center' }}>
            <Popconfirm
              title={`Do you want to ${commonStrategy ? 'deselect' : 'assign'} all products?`}
              placement='left'
              onConfirm={() =>
                assignToDefault({
                  strategyId: _id,
                  userId: currentUser.id,
                  assignToAllProducts: !commonStrategy
                })
                  .then(() => setTimeout(() => getStrategies(), 100))}>
              <Tooltip title={commonStrategy ? 'Remove from all Products' : 'Assign to all Products'}>
                <Button
                  style={{ marginRight: 5 }}
                  size='small'
                  icon={commonStrategy ? 'close-circle' : 'check-circle'}
                />
              </Tooltip>
            </Popconfirm>
            {userId && (
              <>
                <Tooltip placement='right' title='Edit Strategy'>
                  <Button
                    key='edit'
                    style={{ marginRight: 5 }}
                    size='small'
                    icon='edit'
                    onClick={() => this.handleEditStrategy(data._id)}
                  />
                </Tooltip>
                <Tooltip title='Delete Strategy'>
                  <Button
                    key='delete'
                    style={{ marginRight: 5 }}
                    size='small'
                    icon='delete'
                    onClick={() => this.handleDeleteStrategy(data)}
                  />
                </Tooltip>
              </>
            )}
          </div>
        );
      },
    }
  ];

  handleViewStrategy = (hash) => {
    this.props.setViewingFlag(true);
    this.props.loadHashToAddStrategyForm(hash);
    window.open('/react/reprice/strategy/+', '_self');
  }

  handleEditStrategy = (id) => {
    window.open(`/react/reprice/strategy/${id}`, '_self');
  }

  handleDeleteStrategy = (data) => {
    const { name, _id } = data;
    confirm({
      title: 'Delete Strategy',
      content: `Do you really want to Delete Strategy "${name}"?`,
      okText: 'Yes',
      cancelText: 'No',
      onOk: () => this.props.deleteStrategy(_id)
    });
  }


  onPageSizeChange = (current, pageSize) => {
    const { setPageSize } = this.props;
    setPageSize(pageSize);
    this.props.getStrategies();
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber } = this.props;
    setPageNumber(pageNumber);
    this.props.getStrategies();
  }

  handleKeywordFilterChange = (key) => {
    this.props.setStrategyKeywordFilter(key);
    this.props.getStrategies();
  }

  refreshGrid = () => {
    this.props.getStrategies();
  }

  render() {
    const { pagination, fetching, strategies, totalStartegies } = this.props.Strategies;
    const { showSyncSpin } = this.state;

    return (
      <div id='mainDivForRepriceModule' style={{ height: 'calc(100% - 15px)', marginLeft: '-20px', marginRight: '-20px' }}>
        <Spin
          style={{ color: 'red', fontSize: 16 }}
          tip="We are setting up Repricer's Data. It may take up to 30 minutes. Please come back later."
          spinning={showSyncSpin}
          indicator={<div style={{ margin: '-60px' }} ><Icon type="info-circle" style={{ fontSize: 60, color: 'red' }} /></div>}>
          <PageHeader
            style={{ height: '54px' }}
            title='Strategies'
            extra={[
              <Input key='filter' placeholder='Search Strategy' onChange={(e) => this.handleKeywordFilterChange(e.target.value)} />,
              <Button type='primary' key='update' onClick={() => window.open('/react/reprice/strategy/+', '_self')}>Add New Strategy</Button>
            ]}
          />
          <div id='nested-spin' style={{ height: 'calc(100% - 54px)' }}>
            <Spin tip='Loading...' spinning={fetching}>
              <div className='ag-theme-balham' style={{ height: '100%', padding: '10px', marginBottom: '10px' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  rowSelection='multiple'
                  deltaRowDataMode={false}
                  animateRows={true}
                  columnDefs={this.columnDefinitions}
                  rowData={strategies}
                  getRowStyle={({ data }) => {
                    if (data.commonStrategy) {
                      return {
                        background: '#2BAE66FF',
                        border: '#2BAE66FF 1px solid',
                        color: '#fff'
                      }
                    }
                  }}
                  rowHeight={30}
                  getRowNodeId={({ id }) => id}
                  pagination={false}
                  suppressRowClickSelection={true}
                  suppressPaginationPanel={true}
                  suppressScrollOnNewData={true}
                  sideBar={sideBar}
                />
              </div>
            </Spin>
          </div>
          <div style={{ marginTop: '5px', height: '20px' }}>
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
                  total={totalStartegies}
                  onChange={this.onPageChange}
                  showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} Strategies`}
                />
              </Col>
              <Col span={1}>
                <div>
                  <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
                </div>
              </Col>
            </Row>
          </div>
        </Spin>
      </div>
    )
  }
}

export default Listing;
