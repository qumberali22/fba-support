import React, { useState, Fragment } from 'react';
import { Checkbox, Row, Col, Tooltip } from 'antd';
import { walamartCheckList } from '../../../constants/walmartCheckList';

const WalmartCheckList = (props) => {
  const { setUncheckedLists, checkedWalmartFields, setExtractedValues } = props || {};
  const [fixedLists, setFixedLists] = useState(["UPC",
    "Price",
    "Length",
    "Width",
    "Height",
    "Weight",
    "Cost",
    "Fulfillment Fee",
    "Storage Fee",
    "Referral Fee",
    "Net Profit ($)",
    "ROI",
    "Sales Rank"])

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
                  <Tooltip title={fixedLists.includes(item) ? 'This column is required for calculations. You cannot unmark it.' : ''}>
                    <Checkbox value={item} defaultChecked={true} disabled={fixedLists.includes(item)}>
                      {item}
                    </Checkbox>
                  </Tooltip>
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