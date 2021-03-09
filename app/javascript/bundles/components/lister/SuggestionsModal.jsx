import React, { Component } from 'react';
import { Modal, Spin, Button, Input, Tooltip, Tag, Icon } from 'antd'
import { AgGridReact } from 'ag-grid-react'
import { round } from 'lodash';

const { Group } = Input
class SuggestionModal extends Component {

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
      headerName: 'UPC',
      field: 'upc',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Source Type',
      field: 'source_type',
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
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Destination Identidier',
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
      headerName: 'ProfitAble',
      field: 'profitable',
      width: 120,
      cellRendererFramework: ({ value }) => value ? <div style={{ textAlign: 'center' }}><Icon type="check" /></div> : <div style={{ textAlign: 'center' }}><Icon type="close" /></div>
    },
    {
      headerName: 'Actions',
      width: 180,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({ node }) => {
        const { data } = node || {};
        const { id, status, destination_identifier } = data || {}
        if (status === 'PENDING') {
          return (
            <Group >
              <Tooltip title="Approve">
                <Button style={{ color: '#fff', background: '#52c41a' }} size="small" onClick={() => this.props.approved(id, destination_identifier)} disabled={status === 'PENDING' ? false : true} >Approve</Button>
              </Tooltip>
            </Group>
          )
        } else if (status === 'APPROVED') {
          return <div>
            <Tag color="#FF4848">Disapprove All</Tag>
          </div>
        }
      }
    }
  ]

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  render() {
    const { suggestions } = this.props;

    return (
      <Modal width="80%" visible={this.props.showSuggestionsModal} onCancel={this.props.closeSuggestionModal} footer={null} maskClosable={false}>
        <Button type="danger" onClick={() => this.props.disapproved(suggestions[0].id)}>Dis-Approve</Button>
        <div style={{ height: '100%' }}>
          <Spin tip="Loading ..." spinning={this.props.fetching}>
            <div className="ag-theme-balham" style={{ height: '500px', padding: '20px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={true}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={suggestions}
                rowHeight={30}
                getRowNodeId={({ id }) => id}
                enableCellTextSelection={true}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
              />
            </div>
          </Spin>
        </div>
      </Modal>

    )
  }

}

export default SuggestionModal;
