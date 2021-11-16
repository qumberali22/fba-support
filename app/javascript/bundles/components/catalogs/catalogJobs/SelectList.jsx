import React, { useState } from 'react';
import { Drawer, Tabs, PageHeader, Button, Tooltip } from 'antd'
import AmazonListFile from './AmazonList';
import WalmartFile from './WalmartCheckList';

const SelectList = (props) => {
  const { openListDrawer, close, setExtractedValues, saveUserSetting, startProcess } = props || {}
  const [unCheckedAmazonElements, setUnCheckedAmazonElements] = useState([]);
  const [unCheckedWalmartElements, setUnCheckedWalmartElements] = useState([]);

  const setUncheckedFields = ({ unCheckedLists, type }) => {
    if (type == 'amazon') {
      setUnCheckedAmazonElements(unCheckedLists)
    } else {
      setUnCheckedWalmartElements(unCheckedLists)
    }
  }

  const saveUserSettings = () => {
    setExtractedValues({ walmartExtractedValues: unCheckedWalmartElements, amazonExtractedValues: unCheckedAmazonElements })
    saveUserSetting();
  }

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
      <PageHeader
        title="Amazon Fields: "
        style={{ marginTop: '-2.4rem', marginLeft: '-3rem' }}
      />
      <AmazonListFile
        setUncheckedLists={({ list, type }) => setUncheckedFields({ unCheckedLists: list, type })}
      />
      <PageHeader
        title="Walmart Files: "
        style={{ marginLeft: '-3rem' }}
      />
      <WalmartFile
        setUncheckedLists={({ list, type }) => setUncheckedFields({ unCheckedLists: list, type })}
      />
      <div
        style={{ marginTop: '3.5rem', textAlign: 'end' }}
      >
        <Button
          type="primary"
          style={{ marginRight: '0.5rem' }}
        >
          Close
        </Button>
        <Tooltip title="Save File Setting">
          <Button
            type="primary"
            style={{ marginRight: '0.5rem' }}
            onClick={saveUserSettings}
          >
            Save
          </Button>
        </Tooltip>

        <Button
          type="primary"
          style={{ marginRight: '5rem' }}
          onClick={(event) => startProcess(event)}
        >
          Start Processing
        </Button>
      </div>


      {/* <Tabs defaultActiveKey={"amazon"} style={{ marginTop: "-2.5rem", height: '100%' }} >
        <TabPane tab="Amazon" key="amazon" style={{ height: '100%' }} className="amazon_listing">
          <AmazonListFile {...props} />
        </TabPane>
        <TabPane tab="Walmart" key="walmart" style={{ height: '100%' }} className="walmart_listing">
          <WalmartFile {...props} />
        </TabPane>
      </Tabs> */}
    </Drawer>
  )
}

export default SelectList

