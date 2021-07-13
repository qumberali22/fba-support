import React, { Component } from 'react';
import { Drawer, Spin, Tabs, } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import moment from 'moment';
import { round } from 'lodash'
import JournalPaymentHistoryPo from './JournalPaymentHistoryPo';

const { TabPane } = Tabs



class JournalPaymentHistoryDrawer extends Component {


  tabChangeHandler = (key) => {
    const { getPaymentHistory, selectedUserId, selectedPendingId } = this.props;
    if (key == 1) {
      getPaymentHistory(selectedPendingId)
    } else {
      getPaymentHistory(selectedPendingId, selectedUserId)
    }
  }



  render() {
    const { openPaymentHistoryDrawer, closePaymentHistoryDrawer, journal_payment_history } = this.props
    return (
      <Drawer
        destroyOnClose={true}
        style={{
          marginTop: '55px',
        }}
        bodyStyle={{ height: 'calc(100% - 31px)' }}
        title={
          <div>
            Payment History
        </div>
        }
        width='80%'
        maskClosable={false}
        onClose={closePaymentHistoryDrawer}
        visible={openPaymentHistoryDrawer}
      >
        <Tabs
          defaultActiveKey="1"
          size="small"
          style={{ height: 'calc(100% - 20px)', margin: '-2rem 0 0 -1rem' }}
          onChange={this.tabChangeHandler}
        >
          <TabPane
            tab="PO View"
            key="1"
            style={{ height: '100%' }}
          >
            <JournalPaymentHistoryPo {...this.props} />
          </TabPane>
          <TabPane tab="User View" key="2">
            <JournalPaymentHistoryPo {...this.props} />
          </TabPane>
        </Tabs>

      </Drawer>
    )
  }
};

export default JournalPaymentHistoryDrawer;