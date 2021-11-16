import React, { useState, Fragment } from 'react'
import { Checkbox, Row, Col } from 'antd';
import { walamartCheckList } from '../../../constants/walmartCheckList';

const WalmartCheckList = (props) => {
  const { close, setExtractedValues, setUncheckedLists } = props || {};

  const [unCheckedWalmartElements, setUnCheckedWalmartElements] = useState([]);
  const [popoverVissible, setPopOverVisible] = useState(false)

  const walamartCheckListHandler = (checkedValues) => {
    let unCheckedArray = []
    walamartCheckList.forEach((item) => {
      if (!checkedValues.includes(item)) {
        unCheckedArray.push(item)
      }
    })

    setUncheckedLists({ list: unCheckedArray, type: "walmart" })
  }

  return (
    <Fragment>
      <Checkbox.Group style={{ width: '100%', marginLeft: '1.7rem' }} defaultValue={walamartCheckList} onChange={walamartCheckListHandler}>
        <Row>
          {
            walamartCheckList?.map((item, index) => {
              return (
                <Col key={index} span={8}>
                  <Checkbox value={item} defaultChecked={true}>
                    {item}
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
          marginTop: '12rem',
        }}
      >
        <Button
          type="primary"
          onClick={close}
          style={{ marginRight: '1rem' }}
        >
          Cancel
        </Button>

        <Button
          type="primary"
          onClick={saveExtractedValues}
          style={{ marginRight: '1rem' }}
        >
          Save
        </Button>

        <Popover
          placement="bottomLeft"
          trigger="click"
          title="Do you want to save file changes and start Walmart file processing?"
          visible={popoverVissible}
          onVisibleChange={(visible) => setPopOverVisible(visible)}
          content={
            <Group style={{ textAlign: 'end' }}>
              <Button
                size="small"
                type="primary"
                style={{ marginRight: '0.5rem' }}
                onClick={() => warPandeWch('Walmart File Processing Should Start')}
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
          >
            Save Changes And Close
          </Button>
        </Popover>

      </div> */}
    </Fragment>
  )

}

export default WalmartCheckList;