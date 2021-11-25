import React, { useState, Fragment } from 'react'
import { Checkbox, Row, Col } from 'antd';
import { walamartCheckList } from '../../../constants/walmartCheckList';

const WalmartCheckList = (props) => {
  const { setUncheckedLists, checkedWalmartFields, setExtractedValues } = props || {};

  const walamartCheckListHandler = (checkedValues) => {
    let unCheckedArray = []
    walamartCheckList.forEach((item) => {
      if (!checkedValues.includes(item)) {
        unCheckedArray.push(item)
      }
    })
    setExtractedValues({ walmartExtractedValues: unCheckedArray })
  }

  return (
    <Fragment>
      <Checkbox.Group style={{ width: '100%', marginLeft: '1.7rem' }} defaultValue={checkedWalmartFields} onChange={walamartCheckListHandler}>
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
    </Fragment>
  )

}

export default WalmartCheckList;