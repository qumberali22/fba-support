import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Button, Input, Select, Tooltip, Popconfirm } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import _ from 'lodash';
import moment from 'moment';
const { Option } = Select;

class LocationModal extends Component {
  columnDefinitions = [
    {
      headerName: 'Location #',
      field: 'location_number',
      width: 110,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'shipment ID',
      field: 'shipment_id',
      width: 150,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Shipmnet Name',
      field: 'shipment_name',
      width: 120,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Processing Remaining',
      field: 'processing_remaining',
      width: 120,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { shipment_id, processing_remaining } = data || {};
        return shipment_id ? processing_remaining : 'N/A'
      }
    }, {
      headerName: 'Destination',
      field: 'shipment_destination',
      width: 120,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: `SKU's`,
      field: 'items_count',
      width: 85,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { shipment_id, items_count } = data || {};
        return shipment_id ? items_count : 'N/A'
      }
    }, {
      headerName: 'User',
      field: 'user.full_name',
      width: 120,
      sortable: true,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Assigned At',
      width: 120,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { shipment_id, created_at } = data || {};
        return shipment_id ? moment(created_at).format('LL') : 'N/A'
      }
    }, {
      headerName: 'Assigned By',
      width: 150,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { shipment_id, assigned_by } = data || {};
        return !shipment_id || !assigned_by ? 'N/A' : assigned_by.full_name
      }
    }, {
      headerName: 'Actions',
      pinned: 'right',
      width: 140,
      sortable: false,
      cellRendererFramework: ({ data }) => {
        const { markAsShipped, showLocations, removeFromLocations } = this.props;
        const { inbound_shipment_id, shipment_id } = data || {};
        return (
          <div>
            <Tooltip title='Mark as Shipped'>
              <Button
                disabled={!shipment_id}
                icon='check'
                onClick={() => {
                  markAsShipped({ id: inbound_shipment_id })
                    .then(() => showLocations({ availableLocationsOnly: false }))
                }}
                style={{ width: 35, marginRight: 5 }}
                size='small'>
              </Button>
            </Tooltip>

            <Popconfirm
              disabled={!shipment_id}
              placement="left"
              title="Do you want to release a location ?"
              okText='Release'
              onConfirm={() => {
                removeFromLocations({ id: inbound_shipment_id })
                  .then(() => showLocations({ availableLocationsOnly: false }))
              }}
              okButtonProps={{
                type: 'danger',
                style: {
                  backgroundColor: '#f5222d',
                  color: '#fff'
                }
              }}>
              <Tooltip title='Remove'>
                <Button
                  icon='delete'
                  type='danger'
                  disabled={!shipment_id}
                  style={{ width: 35, marginRight: 5 }}
                  size='small'>
                </Button>
              </Tooltip>
            </Popconfirm>

            <Tooltip title='Transport Plan'>
              <Button
                style={{ width: 35, marginRight: 5 }}
                icon='link'
                disabled={!shipment_id}
                onClick={() => {
                  const { origin } = window.location;
                  window.open(`${origin}/inbound_shipments/${inbound_shipment_id}`)
                }}
                size='small'
              />
            </Tooltip>
          </div>
        );
      }
    }
  ];

  handleClose = () => {
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  setKeywordFilter = _.debounce(({ target: { value } }) => {
    const { setKeywordFilterForShipmentLocations, showLocations } = this.props;

    setKeywordFilterForShipmentLocations({ keyword: value });
    showLocations({});
  }, 500)

  selectUserFilter = (userId) => {
    const { setUserFilterForShipmentLocations, showLocations } = this.props;

    setUserFilterForShipmentLocations(Number(userId));
    showLocations({});
  }

  handleClose = () => {
    const { onClose, setKeywordFilterForShipmentLocations, setUserFilterForShipmentLocations } = this.props;
    setKeywordFilterForShipmentLocations({});
    setUserFilterForShipmentLocations();
    onClose();
  }

  render() {
    const { isLocationModalOpen, shipmentLocataions, users } = this.props;
    const { fetching, locations } = shipmentLocataions || {};

    const usersOptions = users.map(({ id, full_name, email }) => {
      full_name = full_name === "" || full_name === " " ? null : full_name;
      let label = email;
      if (full_name) label = `${full_name}${email}`;
      return (
        <Option key={id} value={id} label={label}>
          <div>{full_name}</div>
          <div style={{ fontSize: "13px" }}>{email}</div>
        </Option>
      );
    });

    return (
      <Modal
        width='70%'
        visible={isLocationModalOpen}
        footer={null}
        onCancel={this.handleClose}
        destroyOnClose={true}>
        <div>
          <PageHeader
            style={{ height: '54px' }}
            title='Shipment Locations'
            extra={[
              <Select
                key='1'
                maxTagTextLength={10}
                getPopupContainer={trigger => trigger.parentNode}
                showSearch
                allowClear
                optionFilterProp='label'
                style={{
                  width: '200px',
                  marginRight: 10,
                  height: '30px'
                }}
                placeholder='Search by Users'
                onChange={this.selectUserFilter}>
                {usersOptions}
              </Select>,
              <Input
                key='2'
                onChange={(e) => {
                  e.persist();
                  this.setKeywordFilter(e);
                }}
                placeholder="Search by Shipment ID"
                style={{ width: '200px' }}
              />
            ]}
          />
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: 'calc(70vh - 54px)', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowData={locations}
                rowSelection='multiple'
                deltaRowDataMode={false}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                rowHeight={30}
                getRowStyle={({ data }) => {
                  const { processing_remaining, shipment_id } = data || {};
                  if (processing_remaining === 0 && shipment_id) {
                    return {
                      background: '#2BAE66FF',
                      border: '#2BAE66FF 1px solid',
                      color: '#fff'
                    }
                  }
                }}
                enableCellTextSelection={true}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                onSelectionChanged={this.handleSelection}
                defaultColDef={this.defaultColDef}
              />
            </div>
          </Spin>
        </div>
      </Modal>
    );
  }
}

export default LocationModal;
