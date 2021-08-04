import React, { Component } from 'react'
import { PageHeader, Tag, Spin, Tooltip, Button, Icon, Input } from 'antd';
import { AgGridReact } from 'ag-grid-react';

import ShipmentItemsModal from './ShipmentItemsModal';
const { Group } = Input;

export default class InboundShipmentGrid extends Component {
  state = {
    isShipmentItemModalOpen: false,
    menuSwitchValue: false,
    shipmentItemId: '',
    switchToggled: false
  }

  columnDefinitions = [
    {
      headerName: 'Shipment ID',
      field: 'shipment_id',
      width: 150
    },
    {
      headerName: 'Shipment Name',
      field: 'shipment_name',
      width: 180
    },
    {
      headerName: 'Dest.',
      field: 'destination_fulfillment_center_id',
      width: 80,
      cellRendererFramework: ({ value }) =>
        value
          ? <a target='_blank' href={`https://www.google.com/search?q=${value}`}>{value}</a>
          : <div>N/A</div>
    },
    {
      headerName: 'Status',
      field: 'status',
      width: 100,
      cellRendererFramework: ({ value }) =>
        value
          ? <Tag color='red'>{value}</Tag>
          : <div>N/A</div>
    },
    {
      headerName: 'Boxes Count',
      field: 'box_count',
      width: 160,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Quantity Remaining To Be Boxed',
      field: 'remaining_qunatity_to_be_boxed',
      width: 230,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Actions',
      pinned: 'right',
      width: 100,
      cellRendererFramework: ({ data }) => {
        return (
          <div>
            <Group compact>
              <Tooltip title='View Shipment Items'>
                <Button
                  icon='bars'
                  onClick={() => this.handleShowShipmentItems({ data })}
                  size='small'>
                </Button>
              </Tooltip>
              <Tooltip title='Transport Plan'>
                <Button
                  style={{ width: 35 }}
                  onClick={() => {
                    const { origin } = window.location;
                    window.open(`${origin}/inbound_shipments/${data.id}`)
                  }}
                  size='small'>
                  <Icon type='link' />
                </Button>
              </Tooltip>
            </Group>
          </div>
        );
      }
    }
  ];

  // disableBu

  handleShowShipmentItems = ({ data }) => {
    const { pendingPoItemsHash } = this.props;
    console.log('handleShowShipmentItems', pendingPoItemsHash);

    if (pendingPoItemsHash?.switchValue) {
      return;
    }

    const { getShipmentItems, getAllBoxes, getBoxById, setBoxId } = this.props;
    const { id } = data || {};

    this.setState({ shipmentItemId: id });
    getShipmentItems({ id });
    getAllBoxes().then((res) => {
      const { payload } = res || {};
      const { boxes } = payload || {};
      if (boxes.length > 0) {
        setBoxId(boxes[0].id)
        getBoxById();
      }
    })

    this.setState({
      isShipmentItemModalOpen: true,
      selectedShipment: data
    });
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

  render() {
    const { poItems, getPoIndex } = this.props;
    const { pendingPoIndex, fetching } = poItems || {};
    const { inbound_shipments, id } = pendingPoIndex || {};

    return (
      <div style={{ height: '100%' }}>
        <PageHeader title="Shipments"
          extra={[
            <Button
              key={1}
              icon='reload'
              style={{ marginRight: '-25px' }}
              type='primary'
              onClick={() => getPoIndex({ poIndexId: id })}
            />
          ]}
        />
        <div style={{ height: '100%' }}>
          <Spin tip='Loading...' spinning={fetching}>
            <div className='ag-theme-balham' style={{ height: '100%' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                rowSelection='multiple'
                deltaRowDataMode={true}
                animateRows={true}
                columnDefs={this.columnDefinitions}
                rowData={inbound_shipments}
                rowHeight={30}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                defaultColDef={this.defaultColDef}
              />
            </div>
          </Spin>
        </div>

        <ShipmentItemsModal
          {...this.props}
          {...this.state}
          onClose={() => this.setState({ isShipmentItemModalOpen: false, shipmentItemId: '' })}
        />
      </div>
    );
  }
}
