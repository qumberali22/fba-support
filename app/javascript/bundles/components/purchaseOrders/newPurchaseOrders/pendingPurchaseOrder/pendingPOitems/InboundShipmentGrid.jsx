import React, { Component } from 'react'
import { PageHeader, Tag, Spin, Tooltip, Button, Icon, Input, notification, Popconfirm } from 'antd';
import { AgGridReact } from 'ag-grid-react';

import ShipmentItemsModal from './ShipmentItemsModal.jsx';
const { Group } = Input;

export default class InboundShipmentGrid extends Component {
  state = {
    isShipmentItemModalOpen: false,
    menuSwitchValue: false,
    shipmentItemId: '',
    case_pack: false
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
      cellRenderer: ({ value }) => value ? value : '0'
    },
    {
      headerName: 'Quantity Remaining To Be Boxed',
      field: 'remaining_qunatity_to_be_boxed',
      width: 230,
      cellRenderer: ({ value }) => value ? value : '0'
    },
    {
      headerName: 'Feed Status',
      field: 'feed_status',
      width: 180,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Error',
      width: 230,
      field: 'feed_message',
      cellRenderer: ({ value, data }) => {
        const { feed_status } = data || {};
        if (feed_status == 'ERROR') {
          return value
        } else {
          return ''
        }
      }
    },
    {
      headerName: 'Actions',
      pinned: 'right',
      width: 130,
      cellRendererFramework: ({ data }) => {
        const { remaining_qunatity_to_be_boxed, feed_status, id } = data || {};
        const { poItems } = this.props || {};
        const { pendingPoIndex } = poItems || {}
        return (
          <div>
            <Group compact>
              <Popconfirm
                placement="left"
                title="Are you sure you want to submit the box content ?"
                onConfirm={() => this.submitBoxContentHandler(id, pendingPoIndex?.case_packed, pendingPoIndex?.id)}
                okText='Yes'
                cancelText="No"
                disabled={remaining_qunatity_to_be_boxed !== 0 || (feed_status && feed_status !== 'ERROR')}
              >
                <Tooltip title="Submit Box Content">
                  <Button
                    icon='check-square'
                    disabled={remaining_qunatity_to_be_boxed !== 0 || (feed_status && feed_status !== 'ERROR')}
                    size='small'
                  />
                </Tooltip>
              </Popconfirm>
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

  submitBoxContentHandler = (inbound_shipment_item_id, case_packed, pendingPoIndexId) => {
    const { submitBoxContent, getPoIndex } = this.props;
    submitBoxContent(inbound_shipment_item_id, case_packed).then(() => {
      getPoIndex({ poIndexId: pendingPoIndexId })
    })
  }

  handleShowShipmentItems = ({ data }) => {
    const { pendingPoItemsHash } = this.props;

    if (pendingPoItemsHash?.switchValue) {
      notification.error({
        message: 'ERROR',
        description: 'Cannot Open Shipment Items as Case Packed is Selected!',
        top: 65
      })
      return;
    }

    const { getShipmentItems, getAllBoxes, getBoxById, setBoxId } = this.props;
    const { id } = data || {};

    this.setState({ shipmentItemId: id });
    getShipmentItems({ id });
    getAllBoxes(id).then((res) => {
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

  closeShipmentItemModal = () => {
    const query = window.location.pathname.split("/");
    const { getPoIndex } = this.props
    this.setState({ isShipmentItemModalOpen: false, shipmentItemId: '' })
    getPoIndex({ poIndexId: query[query.length - 1] })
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
                deltaRowDataMode={false}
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
          onClose={() => this.closeShipmentItemModal()}
        />
      </div>
    );
  }
}
