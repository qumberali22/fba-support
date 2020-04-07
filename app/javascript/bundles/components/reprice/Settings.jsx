import React from 'react';
import { Tooltip, Icon, PageHeader, Modal, Row, Col, Drawer, Spin, Button, Pagination, Card } from 'antd';
import { AgGridReact } from 'ag-grid-react';

import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';

const { confirm } = Modal;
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

class Settings extends React.Component {
  state = {
    isDrawerVisible: false
  }

  componentDidMount() {

  }
 
  handleDeleteStrategy = (data) => {
    // e.preventDefault();
    const { name, _id } = data;

    const instance = this;
    confirm({
      title: 'Delete Strategy',
      content: `Do you really want to Delete Strategy "${name}"?`,
      okText: 'Yes',
      cancelText: 'No',
      onOk() {
        // instance.props.deleteStrategy(_id);
      },
      onCancel() {
      },
    });
  }

  clearLocalState = () => {
    this.setState({
      isDrawerVisible: false
    });
  }

  render() {
    // const {  } = this.props;
    return (
      <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Reprice -> Settings'
        />
        <div className='ag-theme-balham' style={{ height: 'calc(100% - 90px)', padding: '10px', marginBottom: '10px' }}>
          Settings
        </div>
      </div>
    )
  }
}

export default Settings;
