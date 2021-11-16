import React, { Fragment, useState } from 'react';
import { Checkbox, Row, Col } from 'antd'
import { amazonCheckList, amazonCheckListWithIndex } from '../../../constants/amazonCheckList'

const AmazonListFile = (props) => {
  const [unCheckedAmazonElements, setUnCheckedAmazonElements] = useState([])
  const [popoverVissible, setPopOverVisible] = useState(false)
  const { close, setExtractedValues, setUncheckedLists } = props || {}

  const listFileHandler = (checkedValue) => {
    let unCheckedArray = []
    amazonCheckList.forEach((item) => {
      if (!checkedValue.includes(item)) {
        unCheckedArray.push(item)
      }
    })
    setUncheckedLists({ list: unCheckedArray, type: "amazon" })

  }

  return (
    <Fragment>
      <Checkbox.Group style={{ width: '100%', marginLeft: '1.7rem' }} defaultValue={amazonCheckList} onChange={listFileHandler}>
        <Row>
          {
            amazonCheckListWithIndex?.map((item) => {
              const { name, index } = item
              return (
                <Col key={index} span={8}>
                  <Checkbox value={name} defaultChecked={true}>
                    {name}
                  </Checkbox>
                </Col>
              )
            })
          }
        </Row>

      </Checkbox.Group>

      {/* <div
        style={{

          height: 'calc(100% - 44rem)',
          display: 'flex',
          justifyContent: 'flex-end',
          marginTop: '13rem',

        }}
      >
        <Button
          type="primary"
          onClick={close}
          style={{
            marginRight: '1rem'
          }}
        >
          Cancel
        </Button>

        <Button
          type="primary"
          // onClick={() => warPandeWch("Save Button is clicked")}
          onClick={saveExtractedValues}
          style={{
            marginRight: '1rem'
          }}
        >
          Save
        </Button>

        <Popover
          placement="bottomLeft"
          visible={popoverVissible}
          trigger="click"
          title="Do you want to save file changes and start Amazon file processing?"
          onVisibleChange={() => setPopOverVisible(!popoverVissible)}
          content={
            <Group style={{ textAlign: 'end' }}>
              <Button
                size="small"
                type="primary"
                style={{ marginRight: '0.5rem' }}
                onClick={() => warPandeWch("File Processing Should Start")}
              >
                Yes
              </Button>
              <Button
                size="small"
                type="primary"
                onClick={() => setPopOverVisible(false)}
              >
                No
              </Button>
            </Group>
          }

        >
          <Button
            type="primary"
          // disabled={!unCheckedAmazonElements.length}

          >
            Save Changes And Close
          </Button>

        </Popover>
      </div> */}
    </Fragment>
  )
}

export default AmazonListFile