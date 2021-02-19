import React from 'react';
import { Modal, Spin, Button, Input, Tooltip, Icon } from 'antd'
import { AgGridReact } from 'ag-grid-react'
import { round } from 'lodash'

const { Group } = Input
const SuggestionModal = (props) => {

  const defaultColDef = {
    resizable: true
  }
  const formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  const columnDefinitions = [
    {
      headerName: 'Id',
      field: 'id',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'

    },
    {
      headerName: 'Soucrce Identifier',
      field: 'source_identifier',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'

    },
    {
      headerName: 'Destination Identifier',
      field: 'destination_identifier',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Source Price',
      field: 'source_price',
      width: 120,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: 'Destination Price',
      field: 'destination_price',
      width: 130,
      cellRenderer: ({ value }) => formatAmount(value)
    },
    {
      headerName: 'Source Title',
      field: 'source_title',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Destination Title',
      field: 'destination_title',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Actions',
      width: 150,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        return (
          <Group compact>
            <Tooltip title="Approve">
              <Button>
                <Icon type="check" />
              </Button>
            </Tooltip>
            <Tooltip title="DisApprove">
              <Button >
                <Icon type="close" />
              </Button>
            </Tooltip>
          </Group>
        )
      }
    }
  ]

  const modalGridReady = (params) => {
    window.grid = params;
    gridApi = params.api;
    columnApi = params.columnApi;
  }


  return (
    <Modal width="80%" visible={props.showSuggestionsModal} onCancel={props.closeSuggestionModal} footer={null}>
      <div style={{ height: '100%' }}>
        <Spin tip="Loading ..." spinning={props.fetching}>
          <div className="ag-theme-balham" style={{ height: '500px', padding: '20px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={modalGridReady}
              deltaRowDataMode={false}
              animateRows={true}
              defaultColDef={defaultColDef}
              columnDefs={columnDefinitions}
              rowData={props.gridData}
              rowHeight={30}
              enableCellTextSelection={true}
              // getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
            />
          </div>
          {/* <h1>somehting else</h1> */}
        </Spin>
      </div>
    </Modal>
  )
}

export default SuggestionModal;