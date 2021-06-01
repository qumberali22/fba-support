import React, { Component } from 'react';
import { Spin, Input, Tooltip, Button, Select, Icon } from 'antd';
import { AgGridReact } from 'ag-grid-react'
import moment from 'moment';


const { Group } = Input

class HistoryGrid extends Component {

  locationChangeHandler = (value, id) => {
    const { editHistoryGridColumns } = this.props;
    editHistoryGridColumns(id, value, 'location_id');
  }

  setValue = (params, columnName) => {
    let isValueChanged = false
    const { data } = params;
    const { id } = data || {};
    const { editHistoryGridColumns } = this.props;

    if (params.newValue != params.oldValue) {
      if (params.newValue && !isNaN(params.newValue) && !isEmpty(params.newValue) && !(params.newValue.trim() === "")) {
        const quantity = Number(params.newValue);
        if (quantity >= 0) {
          if (columnName == 'unsellable_quantity') {
            data.sellable_quantity = quantity;
            editHistoryGridColumns(id, quantity, 'sellable_quantity');
          }
          // else {
          //   data.unsellable_quantity = quantity
          //   editHistoryGridColumns(id, quantity, 'unsellable_quantity');
          // }
          isValueChanged = true;
          return isValueChanged;
        } else {
          notification.error({
            message: "INVALID VALUE",
            top: 65,
          });
          isValueChanged = false;
          return isValueChanged;
        }
      }
    }
  }


  setSellableValue = (params, columnName) => {
    let isValueChanged = false
    const { data } = params;
    const { id } = data || {};
    const { editHistoryGridColumns } = this.props;

    if (params.newValue != params.oldValue) {
      if (params.newValue && !isNaN(params.newValue) && !isEmpty(params.newValue) && !(params.newValue.trim() === "")) {
        const quantity = Number(params.newValue);
        if (quantity >= 0) {
          if (columnName == 'sellable_quantity') {
            data.sellable_quantity = quantity;
            editHistoryGridColumns(id, quantity, 'sellable_quantity');
          }
          // else {
          //   data.unsellable_quantity = quantity
          //   editHistoryGridColumns(id, quantity, 'unsellable_quantity');
          // }
          isValueChanged = true;
          return isValueChanged;
        } else {
          notification.error({
            message: "INVALID VALUE",
            top: 65,
          });
          isValueChanged = false;
          return isValueChanged;
        }
      }
    }

  }







  columnDefinitions = [
    {
      headerName: 'Received At',
      field: 'created_at',
      cellRenderer: ({ value }) => value ? moment(value).format('LL hh:mm:ss') : 'N/A'
    },
    {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Sellable',
          field: 'sellable_quantity',
          editabale: true,
          valueSetter: (params) => this.setSellableValue(params, 'sellable_quantity'),
          cellRendererFramework: ({ value }) => {
            return (
              <div>
                {value || 'N/A'}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            )
          }
        },
        {
          headerName: 'Un-Sellable',
          field: 'unsellable_quantity',
          editable: true,
          valueSetter: (params) => this.setValue(params, 'unsellable_quantity'),
          cellRendererFramework: ({ value }) => {
            return (
              <div>
                {value || 'N/A'}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            )
          }
        }
      ],
    },
    {
      headerName: 'Location',
      field: '',
      eidtable: true,
      cellRendererFramework: ({ value, data }) => {
        const { locat } = this.props;

        const { location, id } = data || {};
        const { pallet, row } = location || {};
        const locationToShow = pallet || row ? `${pallet}${row}` : '';

        return (
          <Select
            size="small"
            style={{ width: '100%', marginRight: 5 }}
            placeholder='Pick A Location'
            onChange={(value) => this.locationChangeHandler(value, id)}
            allowClear
            defaultValue={locationToShow}
          >
            {locat}
          </Select>
        )
      }
    },
    {
      headerName: 'Actions',
      pinned: 'right',
      width: 130,
      cellRendererFramework: ({ data }) => {
        const { outbound_shipment_id, id } = data || {};
        let tooltip = outbound_shipment_id === null ? 'Delete History' : 'History Exists in Work Orders';
        return (
          <Group>
            {
              <Tooltip title="Delete History">
                <Button
                  disabled={!(outbound_shipment_id === null)}
                  size="small"
                  icon="delete"
                  onClick={() => this.deleteHandler(id)}
                />
              </Tooltip>
            }
            <Tooltip title="Edit History">
              <Button
                size="small"
                icon="edit"
                onClick={() => this.editDataHandler(data)}
              />

            </Tooltip>
          </Group>
        )

      }
    }
  ];


  deleteHandler = (id) => {
    const { deleteLocationItems, selectedPendingPoId, getSavedHistory } = this.props;
    deleteLocationItems(id).then(() => {
      getSavedHistory(selectedPendingPoId);
    })
  }

  editDataHandler = (data) => {
  }


  defaultColDef = {
    resizable: true
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  render() {

    const { fetchingForHistories, location_items } = this.props || {}

    return (
      <div>
        <Spin tip='Loading...' spinning={fetchingForHistories} style={{ paddingTop: '2rem' }}>
          <div className='ag-theme-balham' style={{ height: 'calc(100vh - 330px)' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={location_items}
              rowHeight={30}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              defaultColDef={this.defaultColDef}
            />
          </div>
        </Spin>
      </div>
    )
  }
}

export default HistoryGrid;