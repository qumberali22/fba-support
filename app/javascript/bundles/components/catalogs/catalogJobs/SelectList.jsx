import React, { useState } from 'react';
import { Drawer, PageHeader, Button, Spin } from 'antd'
import AmazonListFile from './AmazonList.jsx';
import WalmartFile from './WalmartCheckList.jsx';

const SelectList = (props) => {
  const {
    openListDrawer,
    close,
    setExtractedValues,
    saveUserSetting,
    startProcess,
    savingUserSetting,
    is_amazon_processing_required,
    is_walmart_processing_required,
  } = props || {}
  const [unCheckedAmazonElements, setUnCheckedAmazonElements] = useState([]);
  const [unCheckedWalmartElements, setUnCheckedWalmartElements] = useState([]);

  const setUncheckedFields = ({ unCheckedLists, type }) => {
    if (type == 'amazon') {
      setUnCheckedAmazonElements(unCheckedLists)
    } else {
      setUnCheckedWalmartElements(unCheckedLists)
    }
  }

  const saveUserSettings = (e) => {
    // setExtractedValues({ walmartExtractedValues: unCheckedWalmartElements, amazonExtractedValues: unCheckedAmazonElements })
    saveUserSetting().then(() => {
      startProcess(e)
    })
  }



  return (
    <Drawer
      title="Select Output Fields"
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
      <Spin spinning={savingUserSetting} tip="Loading ...">
        {
          is_amazon_processing_required && is_walmart_processing_required ? (
            <div>
              <PageHeader
                title="Amazon Fields: "
                style={{ marginTop: '-2.4rem', marginLeft: '-3rem' }}
              />
              <AmazonListFile
                setUncheckedLists={({ list, type }) => setUncheckedFields({ unCheckedLists: list, type })}
                {...props}
              />
              <PageHeader
                title="Walmart Fields: "
                style={{ marginLeft: '-3rem' }}
              />
              <WalmartFile
                setUncheckedLists={({ list, type }) => setUncheckedFields({ unCheckedLists: list, type })}
                {...props}
              />

            </div>
          )
            : is_walmart_processing_required ? (
              <div>
                <PageHeader
                  title="Walmart Fields: "
                  style={{ marginLeft: '-3rem' }}
                />
                <WalmartFile
                  setUncheckedLists={({ list, type }) => setUncheckedFields({ unCheckedLists: list, type })}
                  {...props}
                />
              </div>
            ) : is_amazon_processing_required ? (
              <div>
                <PageHeader
                  title="Amazon Fields: "
                  style={{ marginTop: '-2.4rem', marginLeft: '-3rem' }}
                />
                <AmazonListFile
                  setUncheckedLists={({ list, type }) => setUncheckedFields({ unCheckedLists: list, type })}
                  {...props}
                />
              </div>

            ) : null
        }
        <div
          style={{ marginTop: '3rem', textAlign: 'end' }}
        >
          <Button
            type="primary"
            style={{ marginRight: '0.5rem' }}
            onClick={close}
          >
            Close
          </Button>

          <Button
            type="primary"
            style={{ marginRight: '5rem' }}
            disabled={!is_amazon_processing_required && !is_walmart_processing_required}
            onClick={(e) => saveUserSettings(e)}
          >
            Save and Start Processing
          </Button>
        </div>
      </Spin>
    </Drawer>
  )
}

export default SelectList

