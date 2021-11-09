import React from 'react';
import { Drawer, Tabs } from 'antd'
import AmazonListFile from './AmazonList';
import WalmartFile from './WalmartCheckList';

const { TabPane } = Tabs

const warPandeWch = console.log.bind(console, 'Select List: ')

const SelectList = (props) => {
  const { openListDrawer, close } = props || {}
  return (

    <Drawer
      title="Select Fields For File"
      closable={true}
      style={{ marginTop: 55 }}
      width="65%"
      placement="right"
      onClose={close}
      visible={openListDrawer}
      destroyOnClose={true}
    >
      <Tabs defaultActiveKey="amazon" style={{ marginTop: "-2.5rem" }}>
        <TabPane tab="Amazon" key="amazon">
          <AmazonListFile {...props} />
        </TabPane>
        <TabPane tab="Walmart" key="walmart">
          <WalmartFile {...props} />
        </TabPane>
      </Tabs>
    </Drawer>
  )
}

export default SelectList

