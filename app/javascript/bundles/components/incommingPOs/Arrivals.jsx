import React, { Component, Fragment } from 'react';
import { PageHeader, Spin, Row, Col, Pagination, Button, Icon, Select, Input, Tooltip, Tag } from 'antd'
import { AgGridReact } from 'ag-grid-react';
import moment from 'moment'
import AddToInternalStorageGrid from './addToInternalStorage.jsx';

const { Option } = Select
const { Group } = Input

class Arrivals extends Component {


  state = {
    addToWorkModalOpen: false,
    addToInternalStorageGridData: [],
    locationsForSecondGrid: [],
    pending_po_index_id: '',
    searchUser: undefined
  }

  defaultColDef = {
    resizable: true,
  }


  setTrackingNumber = (params) => {
    let isValueChanged = false;
    const { oldValue, newValue, data } = params;
    const { updateTrackingNumber } = this.props;
    const { id } = data || {};
    if (oldValue !== newValue) {
      if (newValue.trim() !== "") {
        data.tracking_number = newValue;
        updateTrackingNumber(id, newValue);
        isValueChanged = true;
        return isValueChanged
      }
    }
    return isValueChanged;
  }

  columnDefinitions = [
    {
      headerName: 'Received At',
      field: 'received_at',
      width: 180,
      cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm') : 'N/A'
    },
    {
      headerName: 'Po #',
      field: 'pending_po_index.po_code',
      width: 120,
      cellRenderer: ({ value, data }) => {
        const { pending_po_index } = data || {};
        const { po_name } = pending_po_index || {};
        return value || po_name || "N/A"
      }
    },
    {
      headerName: 'PO Type',
      width: 120,
      cellRendererFramework: ({ data }) => {
        const { pending_po_index } = data || {};
        const { storage_status } = pending_po_index || {};

        return (
          (pending_po_index === null || storage_status === null) ? <div>N/A</div> : storage_status === 'Storage Po' ?
            <div style={{ textAlign: 'center' }}>
              <Tag color='#10660e'>Storage Po</Tag>
            </div> :
            <div style={{ textAlign: 'center' }}>
              <Tag color='#126e6e'>Po</Tag>
            </div>
        );
      }
    },
    {
      headerName: 'Tracking #',
      field: 'tracking_number',
      width: 190,
      editable: true,
      valueSetter: this.setTrackingNumber,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {value ? value : 'N/A'}
            <Icon type="edit" style={{ float: "right", fontSize: "16px", marginTop: "5px" }} />
          </div>
        )
      }
    },
    {
      headerName: 'User',
      children: [
        {
          headerName: 'Name',
          field: 'user.full_name',
          width: 130,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
        {
          headerName: 'Email',
          field: 'user.email',
          width: 150,
          cellRenderer: ({ value }) => value ? value : 'N/A'
        },
      ]
    },
    {
      headerName: 'Actions',
      width: 120,
      pinned: 'right',
      cellRendererFramework: ({ data }) => {
        const { pending_po_index } = data || {};
        const { po_code, po_name, storage_status } = pending_po_index || {};
        return (
          <Group>
            {
              po_code ?
                <Tooltip title={storage_status === 'Storage Po' ? "Add to Internal Storage" : 'Only Storage Po can be added to internal storage'}>
                  <Button
                    icon="unordered-list"
                    size="small"
                    onClick={() => this.openPendingPoDrawer(data)}
                    disabled={storage_status !== 'Storage Po'}
                  />
                </Tooltip> : null
            }
          </Group>

        )
      }
    }
  ]

  openPendingPoDrawer = (data) => {
    const { getLocations, getPendingPoIndexes } = this.props
    const { pending_pos, user, id, pending_po_index_id } = data || {};
    this.setState({ pending_po_index_id })
    getPendingPoIndexes(pending_po_index_id)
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

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  onPageSizeChange = (current, per_page) => {
    const { setPageNumber, setPageSize, getArrivedData } = this.props;
    setPageNumber(1);
    setPageSize(per_page);
    getArrivedData();
  }
  onPageChange = (pageNumber) => {
    const { setPageNumber, getArrivedData } = this.props;
    setPageNumber(pageNumber);
    getArrivedData();
  }

  refreshGrid = () => {
    const { getArrivedData } = this.props;
    getArrivedData();
  }



  seleUserHandler = (index) => {
    const { setFilter, getArrivedData, allusers, setPageNumber } = this.props;
    const { id = undefined, full_name = undefined} = allusers[index] || {};
    setPageNumber(1);
    this.setState({
        searchUser: full_name
    });
    setFilter('user_id', id);
    getArrivedData();
  }


  closeInternalStorageDrawer = () => {
    const { resetPersistedState } = this.props;
    this.setState({
      addToWorkModalOpen: false
    });
    resetPersistedState();
  }

  resetArrivalStates = () => {
    this.setState({
      searchUser: undefined,
    });
  }


  render() {
    const { pagination, totalArrivedRecords, pending_po_index_arriveds, fetchingForArrivedData, allusers } = this.props || {};
    const { searchUser } = this.state;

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
      <div id="incomming-pos" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '55px', paddingLeft: '3rem' }}
          title="Arrived In"
          extra={[
            <Select
              style={{ width: '20rem', marginRight: '1rem', textAlign: 'left' }}
              placeholder="Search By Users"
              key="1"
              optionFilterProp="label"
              onChange={this.seleUserHandler}
              allowClear
              showSearch
              value = {searchUser || undefined}
            >
              {usersList}
            </Select>
          ]}
        />
        <div style={{ height: 'calc((100% - 55px) - 32px)', padding: '0 2rem' }}>
          <Spin tip="Loading ....." spinning={fetchingForArrivedData} size="large">
            <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={true}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={pending_po_index_arriveds}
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
                  total={totalArrivedRecords}
                  onChange={this.onPageChange}
                  showTotal={(totalArrivedRecords, range) => `${range[0]}-${range[1]} of ${totalArrivedRecords} items`}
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
      </div>
    )
  }
}

export default Arrivals;