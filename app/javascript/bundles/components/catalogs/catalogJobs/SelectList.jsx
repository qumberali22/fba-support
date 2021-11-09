import React, { useState } from 'react';
import { Drawer, Tabs } from 'antd'
import AmazonListFile from './AmazonList';
import WalmartFile from './WalmartCheckList';

const { TabPane } = Tabs

const warPandeWch = console.log.bind(console, 'Select List: ')

const SelectList = (props) => {
  const { openListDrawer, close, setExtractedValues } = props || {}

  const [activeKey, setActiveKey] = useState("amazon")
  const [amazonExtractedKeys, setAmazonExtractedKeys] = useState([])
  const [walmartExtractedKeys, setWlamartExtractedKeys] = useState([])

  const tabChangeHandler = ({ key, unCheckedAmazonElements = [], unCheckedWalmartElements = [], closeDrawer }) => {
    if (key == 'amazon') {
      // setWlamartExtractedKeys(unCheckedWalmartElements)
      setExtractedValues({ extractedValues: unCheckedWalmartElements.length ? unCheckedWalmartElements : walmartExtractedKeys, type: "walmart" })
      // setWlamartExtractedKeys(unCheckedWalmartElements)
      if (!closeDrawer) {
        setActiveKey(key);
      } else {
        setActiveKey("amazon");
        close();
      }
    } else {
      setActiveKey(key);
      // setAmazonExtractedKeys(unCheckedAmazonElements)
      setExtractedValues({ extractedValues: unCheckedAmazonElements.length ? unCheckedAmazonElements : amazonExtractedKeys, type: "amazon" })
      if (closeDrawer) {
        close()
      }
    }
  }

  const setAmazonValuesHandler = (values) => setAmazonExtractedKeys(values)
  const setWalmartValuesHandler = (values) => setWlamartExtractedKeys(values)


  return (
    <Drawer
      title="Select Fields For File"
      id="list_drawer"
      closable={true}
      style={{ marginTop: 55 }}
      bodyStyle={{ height: '100%' }}
      width="65%"
      placement="right"
      onClose={close}
      visible={openListDrawer}
      destroyOnClose={true}
    >
      <Tabs activeKey={activeKey} style={{ marginTop: "-2.5rem", height: '100%' }} onChange={(key) => tabChangeHandler({ key })}>
        <TabPane tab="Amazon" key="amazon" style={{ height: '100%' }} className="amazon_listing">
          <AmazonListFile {...props} setAmazonValues={(values) => setAmazonValuesHandler(values)} tabChange={({ key, unCheckedAmazonElements, closeDrawer }) => tabChangeHandler({ key, unCheckedAmazonElements, closeDrawer })} />
        </TabPane>
        <TabPane tab="Walmart" key="walmart" style={{ height: '100%' }} className="walmart_listing">
          <WalmartFile {...props} setWalmartValues={(values) => setWalmartValuesHandler(values)} tabChange={({ key, unCheckedWalmartElements, closeDrawer }) => tabChangeHandler({ key, unCheckedWalmartElements, closeDrawer })} />
        </TabPane>
      </Tabs>
    </Drawer>
  )
}

export default SelectList

