import React from 'react';
import {
  Button,
  message,
  Spin,
  Pagination,
  PageHeader,
  Row,
  Col,
  Drawer
} from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';

import CredsDrawer from './CredsDrawer.jsx';

message.config({ top: 60 });

const dummyData = [{
  id: 1, source_identifier: '1234567', destination_identifier: '7654321', source_price: 23, destination_price: 24, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: '1234567', destination_identifier: '7654321', source_price: 23, destination_price: 24, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: '1234567', destination_identifier: '7654321', source_price: 23, destination_price: 24, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: '1234567', destination_identifier: '7654321', source_price: 23, destination_price: 24, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: '1234567', destination_identifier: '7654321', source_price: 23, destination_price: 24, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: '1234567', destination_identifier: '7654321', source_price: 23, destination_price: 24, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: '1234567', destination_identifier: '7654321', source_price: 23, destination_price: 24, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: '1234567', destination_identifier: '7654321', source_price: 23, destination_price: 24, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}, {
  id: 1, source_identifier: '1234567', destination_identifier: '7654321', source_price: 23, destination_price: 24, source_title: '1234567', destination_title: '7654321', listing_status: 'ACTIVE'
}];

// class Orders extends React.Component {
//   render() {
//     return (
//       <div>I am in ORDERS.</div>
//     );
//   }
// }

class BuyingCredentialsGrid extends React.Component {
  state = {
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: []
  }
  componentDidMount() {
    console.log(' DID MOUNT ');
    const { getDataForGrid, currentUser } = this.props || {};
    const { id } = currentUser || {};
    // getDataForGrid(id);
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    resizable: true
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  columnDefinitions = [
    {
      headerName: 'Id',
      field: 'id',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Soucrce Identifier',
      field: 'source_identifier',
      width: 150,
      cellRendererFramework: ({ value, data }) => {
        const { source_path } = data || {};
        return value ? <a href={source_path} target='_blank'>{value}</a> : 'N/A'
      }
    }, {
      headerName: 'Destination Identifier',
      field: 'destination_identifier',
      width: 150,
      cellRendererFramework: ({ value, data }) => {
        const { destination_path } = data || {};
        return value ? <a href={destination_path} target='_blank'>{value}</a> : 'N/A'
      }
    }, {
      headerName: 'Source Price',
      field: 'source_price',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Destination Price',
      field: 'destination_price',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Source Title',
      field: 'source_title',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Destination Title',
      field: 'destination_title',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }, {
      headerName: 'Listing Status',
      field: 'listing_status',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }
  ]

  onPageSizeChange = (current, per_page) => {
    const { setPerPage, getDataForGrid, currentUser } = this.props;
    const { id } = currentUser || {};
    setPerPage(per_page);
    getDataForGrid(id);
  }

  onPageChange = (pageNumber) => {
    const { setPageNum, getDataForGrid, currentUser } = this.props;
    const { id } = currentUser || {};
    setPageNum(pageNumber);
    getDataForGrid(id)
  }

  refreshGrid = () => {
    const { getDataForGrid, currentUser, setPageNum } = this.props || {};
    const { id } = currentUser || {};
    setPageNum(1);
    // getDataForGrid(id)
  }

  showCredsCreateOrUpdateDrawer = (credId) => {
    this.setState({
      isDrawerVisible: true,
      selectedCred: credId
    });
  }

  clearLocalState = () => {
    this.setState({
      isDrawerVisible: false,
      selectedCred: null
    });
  }

  renderDrawerForCredCreateOrUpdate = () => {
    const { isDrawerVisible, selectedCred } = this.state;
    const { vendors } = this.props;
    let credObj = null;
    // if (selectedCred) {
    //   credObj = find(vendors, { id: selectedCred });
    // }

    return (
      <Drawer
        title={selectedCred ? `Edit Purchasing Site Credentials => ${credObj.name}` : 'Add Purchasing Site Credentials '}
        width='60%'
        bodyStyle={{height: 'calc(100% - 55px)', backgroundColor: '#f0f2f5', margin: '-15px'}}
        style={{ marginTop:'55px' }}
        placement='right'
        closable={true}
        mask={true}
        onClose={this.clearLocalState}
        maskClosable={false}
        destroyOnClose={true}
        visible={isDrawerVisible}
      >
        <CredsDrawer
          selectedCred={credObj}
          clearLocalState={this.clearLocalState}
          {...this.props}
        />
      </Drawer>
    )
  }

  render() {
    const { form, fetching, pagination, total, currentUser, profitableProducts } = this.props;
    const { per_page, page_num } = pagination || {};
    const { id } = currentUser || {};

    return (
      <div id='main-div-auto-ordering-upload' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          extra={[
            <Button
              icon="plus-circle"
              onClick={() => this.showCredsCreateOrUpdateDrawer(null)}
              >
              Add Purchase Account Credentials
            </Button>
          ]}
        />
        <div className="ag-theme-balham" style={{ height: 'calc(100% - 36px - 98px)', pading: '10px' }}>
          <Spin style={{ height: '100%'}} tip="Loading ..." spinning={false}>
            <div style={{ height: '100%', margin: '0px 20px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={false}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={dummyData}
                rowHeight={30}
                enableCellTextSelection={true}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
              />
            </div>
          </Spin>
        </div>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={page_num}
                defaultPageSize={per_page ? per_page : 25}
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
                <Button onClick={this.refreshGrid} key='2' type='primary' icon='reload'></Button>
              </div>
            </Col>
          </Row>
        </div>
        {this.renderDrawerForCredCreateOrUpdate()}
      </div>
    );
  }
}

export default BuyingCredentialsGrid;
