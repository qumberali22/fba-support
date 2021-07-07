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
    // const { getProfitableMatches, currentUser } = this.props;
    // const { id } = currentUser || {};
    // getProfitableMatches(id)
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
      headerName: 'UPC',
      field: 'upc',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Soucrce Type',
      field: 'source_type',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'

    },
    {
      headerName: 'Source Identifier',
      field: 'source_path',
      cellRendererFramework: ({ value, data }) => {
        const { source_identifier } = data || {}
        return value ? <a href={`${value}`} target={'_blank'}>{source_identifier}</a> : 'N/A'
      }
    },
    {
      headerName: 'Source Price',
      field: 'source_price',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },

    {
      headerName: 'Destination Type',
      field: 'destination_type',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Destination Identifier',
      field: 'destination_path',
      cellRendererFramework: ({ value, data }) => {
        const { destination_identifier } = data || {}
        return value ? <a href={`${value}`} target={'_blank'}>{destination_identifier}</a> : 'N/A'
      }
    },
    {
      headerName: 'Destination Price',
      field: 'destination_price',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Profitable',
      field: 'profitable',
      width: 120,
      cellRendererFramework: ({ value }) => value ? <div style={{ textAlign: 'center' }}><Icon type="check" /></div> : <div style={{ textAlign: 'center' }}><Icon type="close" /></div>
    },
    {
      headerName: 'Category',
      field: 'category',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Sub-Category',
      field: 'sub_category',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Actions',
      width: 200,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({ node }) => {
        const { data } = node || {};
        const { id, destination_identifier, status, related_products } = data || {};
        const { matches } = related_products || {}
        if (status == 'PENDING') {
          return (
            <Group >
              <Tooltip title="Approve">
                <Button
                  type="success"
                  style={{ color: '#fff', background: '#52c41a', }}
                  onClick={() => { }}
                  disabled={status === 'PENDING' ? false : true}
                  size="small"
                >
                  Approve
                </Button>
              </Tooltip>
              <Tooltip title="Disapprove">
                <Button
                  type="danger"
                  style={{ color: '#fff', background: '#FF4848', }}
                  onClick={() => {}}
                  disabled={status === 'PENDING' ? false : true}
                  size="small"
                >
                  DisApprove
                </Button>
              </Tooltip>
            </Group>
          )
        } else if (status == 'APPROVED') {
          return <div>
            <Tag color="#52c41a">Approved</Tag>
          </div>
        } else {
          return <div>
            <Tag color="#FF4848">Disapproved</Tag>
          </div>
        }
      }
    }
  ]

  onPageSizeChange = (current, per_page) => {
    const { changePageSize, changePage, getProfitableMatches, currentUser } = this.props;
    const { id } = currentUser || {}
    changePage(1);
    changePageSize(per_page);
    // getProfitableMatches(id);

  }

  onPageChange = (pageNumber) => {
    const { changePage, getProfitableMatches, currentUser } = this.props;
    const { id } = currentUser || {}
    changePage(pageNumber);
    // getProfitableMatches(id);
  }

  refreshGrid = () => {
    const { getProfitableMatches, currentUser } = this.props;
    const { id } = currentUser || {};
    // getProfitableMatches(id)
  }

  addNewBrand = () => {
    this.setState({ isNewBrandsModalVisible: true })
  }
  addSingleBrands = (data) => {
    const { brandsList } = this.state;
    const newBrandsList = [ ...brandsList, data ];
    this.setState({ brandsList: newBrandsList });
  }
  submitBrands = () => {
    const { brandsList } = this.state;
    const { addBrands, currentUser: { id: user_id } } = this.props;
    const restricted_brand = brandsList.map(item => item.brandName);
    addBrands({ restricted_brand, user_id});
  }
  removeSingleBrands = (id) => {
    const { brandsList } = this.state;
    const newBrandsList = brandsList.filter(item => item.id === id);
    this.setState({ brandsList: newBrandsList });
  }
  setKeywordFilter = _.debounce(({ target: { value } }) => {
    const { keywordFilter, getProfitableMatches, currentUser, changePage } = this.props;
    const { id } = currentUser || {};
    keywordFilter(value);
    changePage(1)
    // getProfitableMatches(id)
  }, 500)

  render() {
    const { isNewBrandsModalVisible, brandsList } = this.state;
    const { fetching, pagination, total, gridData, addBrands, getBrands } = this.props;
    return (
      <div id="profit-able-matches" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title="Restricted Accounts"
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: "0 10px", backgroundColor: "#fff" }}>
          <Input
            placeholder="Search Source Identifier"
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
                rowData={gridData}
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
          getBrands={getBrands}
        />
      </div>
    )
  }
}

export default Form.create({ name: 'RestrictedBrandsGrid' })(RestrictedBrandsGrid);
