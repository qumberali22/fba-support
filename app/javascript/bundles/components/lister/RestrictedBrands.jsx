import React, { Component } from 'react';
import { PageHeader, Form, Button, Icon, Row, Col, Spin, Pagination, Input, Tooltip, notification, Tag } from 'antd'
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';
import NewBrandsModal from './NewBrandsModal';
const { Group } = Input;

class RestrictedBrandsGrid extends Component {
  state = {
    brandsList: [],
    isNewBrandsModalVisible: false,
  }

  componentDidMount() {
    const { getRestrictedBrands } = this.props;
    getRestrictedBrands();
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

  closeNewBrandsModal = () => {
    this.setState({ isNewBrandsModalVisible: false })
  }

  columnDefinitions = [
    {
      headerName: 'Name',
      field: 'name',
      width: 420,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Added By',
      field: 'added_by',
      width: 420,
      cellRenderer: ({ value }) => value ? value : 'N/A'

    }
  ]

  onPageSizeChange = (current, per_page) => {
    const { changePageSize, changePage, getRestrictedBrands } = this.props;
    changePage(1);
    changePageSize(per_page);
    getRestrictedBrands();

  }

  onPageChange = (pageNumber) => {
    const { changePage, getRestrictedBrands } = this.props;
    changePage(pageNumber);
    getRestrictedBrands();
  }

  refreshGrid = () => {
    const { getRestrictedBrands } = this.props;
    getRestrictedBrands()
  }

  addNewBrand = () => {
    this.setState({ isNewBrandsModalVisible: true })
  }
  addSingleBrands = (data) => {
    const { brandsList } = this.state;
    if(!brandsList.map(item => item.brandName.toLowerCase().trim()).includes(data.brandName.toLowerCase().trim())){
      const newBrandsList = [ ...brandsList, data ];
      this.setState({ brandsList: newBrandsList });
    } else {
      notification.warning({
        message: 'Brand Name already exists',
        top: 65
      });
    }
  }
  submitBrands = () => {
    const { brandsList } = this.state;
    const { addBrands, currentUser: { id: user_id }, getRestrictedBrands, changePage } = this.props;
    const restricted_brands = brandsList.map(item => item.brandName);
    getRestrictedBrands();
    changePage(1);
    addBrands({ restricted_brands, user_id});
    this.setState({ isNewBrandsModalVisible: false, brandsList: [] });
  }
  removeSingleBrands = (id) => {
    const { brandsList } = this.state;
    const newBrandsList = brandsList.filter(item => item.id === id);
    this.setState({ brandsList: newBrandsList });
  }
  setKeywordFilter = _.debounce(({ target: { value } }) => {
    const { keywordFilter, getRestrictedBrands, changePage } = this.props;
    keywordFilter(value);
    changePage(1)
    getRestrictedBrands();
  }, 500)

  render() {
    const { isNewBrandsModalVisible, brandsList } = this.state;
    const { fetching, pagination, total, restrictedBrandsList } = this.props;
    return (
      <div id="profit-able-matches" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title="Restricted Brands"
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: "0 10px", backgroundColor: "#fff" }}>
          <Input
            placeholder="Search By Brand"
            style={{ width: '20rem', marginRight: 20 }}
            onChange={(e) => {
              e.persist();
              this.setKeywordFilter(e)
            }}
          />
          <Button type="primary" onClick={this.addNewBrand}>
            <Icon type='plus' /> Add New
          </Button>
        </div>
        <div style={{ height: 'calc(100% - 110px)' }}>
          <Spin tip="Loading ....." spinning={fetching} size="large">
            <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                deltaRowDataMode={true}
                animateRows={true}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={restrictedBrandsList}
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
                current={pagination.page_num}
                defaultPageSize={pagination.per_page ? pagination.per_page : 25}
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
        <NewBrandsModal
          isNewBrandsModalVisible={isNewBrandsModalVisible}
          closeNewBrandsModal={this.closeNewBrandsModal}
          addSingleBrands={this.addSingleBrands}
          removeSingleBrands={this.removeSingleBrands}
          brandsList = { brandsList }
          submitBrands={this.submitBrands}
        />
      </div>
    )
  }
}

export default Form.create({ name: 'RestrictedBrandsGrid' })(RestrictedBrandsGrid);
