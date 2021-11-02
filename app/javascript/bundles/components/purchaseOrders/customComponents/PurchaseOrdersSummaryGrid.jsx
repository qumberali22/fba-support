
import React from 'react';
import { sortBy, isEmpty } from 'lodash';
import { Tag, Checkbox, Tooltip } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const sideBar = {
  toolPanels: [{
    id: 'columns',
    labelDefault: 'Columns',
    labelKey: 'columns',
    iconKey: 'columns',
    toolPanel: 'agColumnsToolPanel',
    toolPanelParams: {
      suppressPivots: true,
      suppressPivotMode: true,
      suppressValues: true
    }
  }, {
    id: 'filters',
    labelDefault: 'Filters',
    labelKey: 'filters',
    iconKey: 'filter',
    toolPanel: 'agFiltersToolPanel'
  }],
  defaultToolPanel: false
};

class Grid extends React.Component {

  componentDidUpdate() {
    if (!isEmpty(this.props.childNodeToBeRefreshed)) {
      const { tableData, isChildNodeCheckboxChecked } = this.props;
      tableData.map(({ key }) => {
        if (key === this.props.childNodeToBeRefreshed.data.key) {
          this.props.childNodeToBeRefreshed.data.add_gated_to_po = isChildNodeCheckboxChecked;
        }
      });
      this.gridApi.refreshCells({
        rowNodes: [this.props.childNodeToBeRefreshed],
        force: true
      });
      const { clearChildRefreshedRow } = this.props;
      clearChildRefreshedRow();
    }
  }
  columnDefinitions = [
    {
      headerName: "ASIN",
      field: "asin",
      width: 114,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: "Name",
      field: "name",
      width: 250,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: "Status",
      field: "status",
      width: 150,
      cellRendererFramework: ({ value }) => {
        if (value) {
          if (value === 'OK') {
            return <div style={{ textAlign: 'center' }}>
              <Tag color='#0AA600'>{value}</Tag>
            </div>
          }
          return (
            <div style={{ textAlign: 'center' }}>
              <Tooltip placement='left' title={value}>
                <Tag color='#FF4848'>{value}</Tag>
              </Tooltip>
            </div>
          );
        }
        return "N/A";
      }
    },
    {
      headerName: 'Add Gated to PO',
      field: 'add_gated_to_po',
      width: 130,
      cellRendererFramework: (params) => {
        const { node, data, value } = params;
        const { status, key: itemId } = data;
        const { createIgnoredItemIdsList, showDownloadPDFButton } = this.props;
        return (
          <div style={{ textAlign: 'center' }}>
            <Checkbox
              checked={value || false}
              disabled={showDownloadPDFButton ? true : (status === 'OK') || (!status)}
              onChange={({ target }) => {
                createIgnoredItemIdsList(itemId, node, target.checked);
              }} />
          </div>
        )
      }
    },
    {
      headerName: 'Hold for Pictures',
      field: 'hold_for_pictures',
      width: 130,
      cellRendererFramework: ({ data }) => {
        const { status, key: itemId } = data;
        const { allowGatedProductList, showDownloadPDFButton, updateHoldForPictureIdList } = this.props;
        let disabled = false;
        let tooltip = '';
        if (showDownloadPDFButton || status === 'OK' || !status) {
          disabled = true;
          tooltip = 'Product is not gated.'
        }

        if (status && status !== 'OK' && !allowGatedProductList.includes(itemId)) {
          disabled = true;
          tooltip = 'Please first select add gated to PO.'
        }
        if (disabled) {
          return (
            <div style={{ textAlign: 'center' }}>
              <Tooltip title={tooltip}>
                <Checkbox disabled={true} />
              </Tooltip>
            </div>
          );
        }

        return (
          <div style={{ textAlign: 'center' }}>
            <Checkbox
              onChange={() => updateHoldForPictureIdList(itemId)}
            />
          </div>
        );
      }
    },
    {
      headerName: "Order Quantity",
      field: "quantity",
      width: 128,
      cellRenderer: ({ value }) => {
        if (value >= 0) {
          return value;
        }
        return "N/A";
      }
    }, {
      headerName: "Order Cost",
      field: "cost",
      width: 107,
      cellRenderer: ({ value }) => value || 'N/A'
    }
  ];

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false,
    menuTabs: [],
  };

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
    if (this.props.isForStoragePO) {
      this.columnApi.setColumnVisible('add_gated_to_po', false);
      this.columnApi.setColumnVisible('hold_for_pictures', false);
      this.columnApi.setColumnVisible('status', false);
    }
  }

  sortOrdersBySkuStatuses = (tableData) => {
    return sortBy(tableData, ({ status }) => {
      if (status !== 'OK') {
        return status;
      }
    });
  };

  render() {
    const { tableData } = this.props;
    const sortedOrdersData = this.sortOrdersBySkuStatuses(tableData);
    return (
      <div
        id="mainDivForPOSummaryGrid"
        style={{ height: "100%" }}
      >
        <div
          className="ag-theme-balham"
          style={{ height: '100%', paddingBottom: '10px', paddingTop: '10px' }}
        >
          <AgGridReact
            reactNext={true}
            onGridReady={this.gridReady}
            rowSelection="multiple"
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={this.columnDefinitions}
            rowData={sortedOrdersData}
            rowHeight={30}
            enableCellTextSelection={true}
            getRowNodeId={({ id }) => id}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            sideBar={sideBar}
            defaultColDef={this.defaultColDef}
          />
        </div>
      </div>
    );
  }
}

export default Grid;




