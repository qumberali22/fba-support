import React from 'react';
import { Tabs, Drawer, } from 'antd';
import PaymentHistoryPo from './PaymentHistroyPo';
const { TabPane } = Tabs;


const PaymentHistoryDrawer = (props) => {
  const { closeDrawer, visible } = props || {};


  const tabChangeHandler = (key) => {
    const { getPaymentHistoryPoVise, selectedPendingPoIndexId, selectedPoUserId } = props;
    if (key == 1) {
      getPaymentHistoryPoVise(selectedPendingPoIndexId)
    } else {
      getPaymentHistoryPoVise(selectedPendingPoIndexId, selectedPoUserId)
    }
  }

  return (
    <Drawer
      destroyOnClose={true}
      style={{
        marginTop: '55px',
      }}
      bodyStyle={{ height: '100%', overflow: 'hidden' }}
      title={
        <div>
          Payment History
        </div>
      }
      width='80%'
      maskClosable={false}
      onClose={() => {
        closeDrawer(false);
      }}
      visible={visible}
    >
      <Tabs
        defaultActiveKey="1"
        size="small"
        style={{ height: 'calc(100% - 20px)', margin: '-2rem 0 0 -1rem' }}
        onChange={tabChangeHandler}
      >
        <TabPane
          tab="PO View"
          key="1"
          style={{ height: '100%' }}
        >
          <PaymentHistoryPo {...props} />
        </TabPane>
        <TabPane tab="User View" key="2">
          <PaymentHistoryPo {...props} />
        </TabPane>
      </Tabs>
    </Drawer>
  )

}

export default PaymentHistoryDrawer