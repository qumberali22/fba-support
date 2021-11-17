import React, { Fragment, useEffect, useState } from 'react';
import { Checkbox, Row, Col } from 'antd'
import { amazonCheckList, amazonCheckListWithIndex } from '../../../constants/amazonCheckList'

const AmazonListFile = (props) => {
  const { setUncheckedLists, checkedAmazonFields, setExtractedValues } = props || {}

  const listFileHandler = (checkedValue) => {
    let unCheckedArray = []
    amazonCheckList.forEach((item) => {
      if (!checkedValue.includes(item)) {
        unCheckedArray.push(item)
      }
    })
    setExtractedValues({ amazonExtractedValues: unCheckedArray })

  }

  return (
    <Fragment>
      <Checkbox.Group style={{ width: '100%', marginLeft: '1.7rem' }} defaultValue={checkedAmazonFields} onChange={listFileHandler}>
        <Row>
          {
            amazonCheckList?.map((item, index) => {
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
    </Fragment>
  )
}

export default AmazonListFile
