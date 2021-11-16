import React, { Fragment, useEffect, useState } from 'react';
import { Checkbox, Row, Col } from 'antd'
import { amazonCheckList, amazonCheckListWithIndex } from '../../../constants/amazonCheckList'

const AmazonListFile = (props) => {
  const { setUncheckedLists, checkedAmazonFields } = props || {}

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
      <Checkbox.Group style={{ width: '100%', marginLeft: '1.7rem' }} defaultValue={checkedAmazonFields} onChange={listFileHandler}>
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
    </Fragment>
  )
}

export default AmazonListFile