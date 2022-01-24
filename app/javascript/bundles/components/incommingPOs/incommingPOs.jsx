import React, { Component } from 'react';
import { PageHeader, Select, Pagination, Row, Col, Button, Spin, Tooltip, Icon, Modal, Input, Card, Statistic, Checkbox, Tag } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faWarehouse } from "@fortawesome/free-solid-svg-icons";
import AddToInternalStorageGrid from './addToInternalStorage';
import ArrivalModal from './ArrivalModal';
import SuperSelect from '../customComponents/SuperSelect';
import moment from 'moment';

const { Option } = Select;
const { confirm } = Modal;
const { Group } = Input;
library.add(faWarehouse);


class IncommingPosComponent extends Component {

  state = {
    modalData: {},
    addToWorkModalOpen: false,
    addToInternalStorageGridData: [],
    locationsForSecondGrid: [],
    openArrivalModal: false,
    pending_po_index_id: '',
    filteredData: {
      searchAddress: undefined,
      searchCompany: undefined,
      searchUser: undefined,
      searchAll: undefined
    }
  }

  componentDidMount() {
    const { getCompanies } = this.props;
    getCompanies();
  }

  markAsReceiveHandler = (poId, po_code, data) => {
    const { vendor, tracking_number } = data || {};
    const { user } = vendor || {};
    const { id, email, full_name } = user || {};
    const { addPOSIndecies, getAddresses } = this.props;
    const modalData = {
      user_name: full_name,
      user_email: email,
      user_id: id,
      tracking_number: tracking_number || '',
      pending_po_index_id: poId
    }
    this.setState({ modalData })

    this.setState({ openArrivalModal: true })
  }
  columnDefinitions = [
    {
      headerName: 'Warehouse',
      field: 'ship_to.title',
      width: 120,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'PO #',
      cellRenderer: ({ data }) => {
        const { po_code, po_name } = data;
        return (po_code || po_name || 'N/A');
      }
    },
    {
      headerName: 'PO Type',
      field: 'storage_status',
      width: 120,
      cellRendererFramework: ({ value }) => (value === 'Storage Po' ?
        <div style={{ textAlign: 'center' }}>
          <Tag color='#10660e'>{value}</Tag>
        </div> :
        <div style={{ textAlign: 'center' }}>
          <Tag color='#126e6e'>Po</Tag>
        </div>)
    },
    {
      headerName: 'Invoice #',
      field: 'invoice_numbers',
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Company Name',
      cellRenderer: ({ data }) => {
        const { vendor } = data || {};
        const { user } = vendor || {};
        const { company } = user || {};
        const { name } = company || {};

        return (name || 'N/A');
      }
    },
    {
      headerName: 'Vendor',
      field: 'vendor.name',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Ship From',
      children: [
        {
          headerName: "Name",
          field: 'ship_from.title',
          width: 130,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Address',
          field: 'ship_from.address_line_1',
          width: 130,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        }
      ]
    },
    {
      headerName: 'Username',
      field: 'vendor.user.full_name',
      width: 120,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Email',
      field: 'vendor.user.email',
      width: 150,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Order ID',
      field: 'order_id',
      width: 100,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Expected Delivery Date',
      field: 'expected_delivery_at',
      width: 150,
      cellRenderer: ({ value }) => value ? moment(value).format('LL') : 'N/A'
    },
    {
      headerName: 'Tracking #',
      field: 'tracking_number',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Actions',
      width: 140,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;
        const { id, received_at, po_code, po_name, vendor, storage_status } = data || {};
        const { user } = vendor || {};
        const { email } = user || {};
        let value = po_code || po_name;
        return (
          <Group>
            {received_at ?
              <Tooltip title="Already marked as Arrived In">
                <Button
                  disabled
                  style={{ width: 40, marginRight: 5 }}
                  size="small"
                >
                  <Icon type="check" />
                </Button>
              </Tooltip>
              :
              <Tooltip title="Mark As Arrived In">
                <Button
                  style={{ width: 40, marginRight: 5 }}
                  size="small"
                  onClick={() => this.markAsReceiveHandler(id, value, data)}
                >
                  <Icon type="check" />
                </Button>
              </Tooltip>
            }

            <Tooltip title={storage_status === 'Storage Po' ? "Add to Internal Storage" : 'Only Storage Po can be added to internal storage'}>
              <Button
                icon="unordered-list"
                size="small"
                onClick={() => this.openAddToInternalStorageModal(data)}
                disabled={storage_status !== 'Storage Po'}
              >
              </Button>
            </Tooltip>

            <Tooltip title="Mark As Hide">
              <Button
                size="small"
                style={{ width: 40, marginRight: 5 }}
                onClick={() => this.hideRow(data)}
              >
                <Icon type="eye-invisible" />
              </Button>
            </Tooltip>
          </Group>
        )
      }
    },
    {
      headerName: 'Received At',
      width: 170,
      field: 'received_at',
      cellRenderer: ({ value }) => (value ? moment(value).format('MMM, DD YYYY hh:mm:ss') : 'N/A')
    },
    {
      headerName: 'Created At',
      field: 'created_at',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    }
  ];

  openAddToInternalStorageModal = (data) => {
    const { getLocations, getPendingPoIndexes } = this.props
    const { pending_pos, vendor, id } = data || {};
    const { user } = vendor || {};
    this.setState({ pending_po_index_id: id })
    getPendingPoIndexes(id)
    getLocations(user.id).then((res) => {
      const { payload } = res || {};
      const { locations } = payload || {};
      this.setState({
        addToWorkModalOpen: true,
        addToInternalStorageGridData: data,
        locationsForSecondGrid: locations
      })
    })
  }


  hideRow = (data) => {
    const { hideRowPermanently, getAddresses } = this.props;
    const { id } = data || {};
    hideRowPermanently({ pending_po_indices_id: id }).then(({ payload }) => {
      const { status } = payload || {}
      if (status == 200) {
        getAddresses();
      }
    })
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }
  onPageSizeChange = (current, per_page) => {
    const { setPageNumber, setPageSize, getAddresses } = this.props;
    setPageNumber(1);
    setPageSize(per_page);
    getAddresses();
  }
  onPageChange = (pageNumber) => {
    const { setPageNumber, getAddresses } = this.props;
    setPageNumber(pageNumber);
    getAddresses();
  }
  handleRoleFilter = (index) => {
    const { setFilter, getAddresses, addresses } = this.props;
    const { id = undefined, title = undefined } = addresses[index] || {};
    this.setState({
      filteredData: {
        ...this.state.filteredData,
        searchAddress: title
      }
    });
    setFilter('address', id);
    getAddresses();
  }
  setKeywordFilter = _.debounce((value) => {
    const { setFilter, getAddresses, setPageNumber } = this.props;
    const keyword = value;
    setPageNumber(1);
    setFilter('keyword', keyword);
    getAddresses()
  }, 500);

  updateSearchState = ({ target: { value } }) => {
    this.setState({
      filteredData: {
        ...this.state.filteredData,
        searchAll: value
      }
    });
    this.setKeywordFilter(value);
  }

  refreshGrid = () => {
    const { getAddresses } = this.props;
    getAddresses();
  }
  defaultColDef = {
    resizable: true
  }

  closeInternalStorageDrawer = () => {
    const { resetPersistedState } = this.props;
    this.setState({
      addToWorkModalOpen: false
    });
    resetPersistedState();
  }


  selectUserHandler = (index) => {
    const { setFilter, getAddresses, allusers } = this.props;
    const { id = undefined, full_name = undefined} = allusers[index] || {};
    this.setState({
      filteredData: {
        ...this.state.filteredData,
        searchUser: full_name
      }
    });
    setFilter('user_id', id);
    getAddresses();
  }

  handleStoragePO = ({ target: { checked } }) => {
    const { setFilter, getAddresses } = this.props;
    setFilter('storage_status', checked ? 'Storage Po' : null);
    getAddresses();
  }

  handleCompanyNameFilter = (index) => {
    const { setFilter, getAddresses, companies } = this.props;
    const { id = undefined, name = undefined } = companies[index] || {};
    this.setState({
      filteredData: {
        ...this.state.filteredData,
        searchCompany: name
      }
    });
    setFilter('company_id', id);
    getAddresses();
  }

  resetIncommingStates = () => {
    console.log('resetStates incoming')
    this.setState({
      filteredData: {
        ...this.state.filteredData,
        searchCompany: undefined,
        searchAddress: undefined,
        searchUser: undefined,
        searchAll: undefined
      }
    });
  }

  render() {
    const { addresses, pending_po_indices, pagination, total, allusers, companies, fetchingPOS } = this.props;
    const { openArrivalModal, modalData, filteredData } = this.state || {};
    const { searchAddress, searchCompany, searchUser, searchAll} = filteredData;

    const usersList = allusers && allusers.map(({ id, full_name, email }, index) => {
      full_name = ((full_name === '' || full_name === ' ') ? null : full_name);
      let label = email;
      if (full_name) label = `${full_name}${email}`;
      return (
        <Option key={id} value={index} label={label}>
          <div>{full_name}</div>
          <div style={{ fontSize: "13px" }}>{email}</div>
        </Option>
      );
    });



    return (
      <div id='incomming-pos' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title="Incomming POS"
          extra={
            [
              <Checkbox
                onChange={this.handleStoragePO}
                style={{ marginRight: 1 }}>
                Storage PO
              </Checkbox>,
              <Tooltip title="Add to Arrival" >
                <Button
                  type="primary"
                  onClick={() => this.setState({ openArrivalModal: true })}
                  style={{ marginRight: 5 }}
                >
                  <FontAwesomeIcon
                    icon='warehouse'
                  />
                </Button>
              </Tooltip>,
              <Select
                key='1'
                style={{ width: '18rem', marginRight: 5 }}
                placeholder='Search By Address'
                onChange={this.handleRoleFilter}
                allowClear
                value = {searchAddress || undefined}  
              >
                {
                  addresses.map((item, index) => {
                    const { title, id } = item;
                    return (
                      <Option key={id} value={index}>{title}</Option>
                    );
                  })
                }
              </Select>,
              <Select
                key='4'
                style={{ width: '23rem', marginRight: 5 }}
                placeholder='Search By Company Name'
                onChange={this.handleCompanyNameFilter}
                allowClear
                value = {searchCompany || undefined}
              >
                {companies?.map(({ id, name }, item) => <Option key={id} value={item}>{name}</Option>)}
              </Select>,
              <Select
                key="3"
                style={{ width: 180, marginRight: 5, textAlign: 'left' }}
                allowClear
                showSearch
                optionFilterProp="label"
                placeholder="Search By Users"
                onChange={this.selectUserHandler}
                value = {searchUser || undefined}
              >
                {usersList}
              </Select>,
              <Input
                suffix={
                  <Tooltip title="OrderId/PoNumber/CustomerName/CustomerEmail/TrackingNo/InvoiceNo">
                    <Icon type="question-circle" />
                  </Tooltip>
                }
                key='2'
                placeholder="Search"
                style={{ width: '20rem', marginRight: 5 }}
                value = {searchAll || undefined}
                onChange={this.updateSearchState}
              />
            ]
          }
        />
        <div style={{ height: 'calc((100% - 54px) - 32px)', padding: '0 2rem' }}>
          <Spin tip="Loading ....." spinning={fetchingPOS} size="large">
            <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={true}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={pending_po_indices}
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

          <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  style={{ float: 'right' }}
                  current={pagination.page}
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
        </div>
        <AddToInternalStorageGrid
          {...this.state}
          {...this.props}
          pending_po_index_id={this.state.pending_po_index_id}
          closeAddToInternalStorageDrawer={this.closeInternalStorageDrawer}
        />
        <ArrivalModal
          visible={openArrivalModal}
          close={() => this.setState({ openArrivalModal: false, modalData: {} })}
          modalData={modalData}
          {...this.props}
        />
      </div >
    )
  }
};


export default IncommingPosComponent;
