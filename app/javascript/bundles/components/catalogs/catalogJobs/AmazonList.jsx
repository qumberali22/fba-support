import React, { Fragment, useState } from 'react';
import { Checkbox, Row, Col, Tooltip } from 'antd'
import { amazonCheckList, } from '../../../constants/amazonCheckList'

const AmazonListFile = (props) => {
  const { setUncheckedLists, checkedAmazonFields, setExtractedValues } = props || {}
  const [fixedLists, setFixedLists] = useState(['BuyBox Price',
    'Cost',
    'Bundle Quantity',
    'FBA Fee',
    'Comm. Fee',
    'Comm. Pct',
    'Storage Fee',
    'Inbound Shipping',
    'ESTIMATED amazon bundle quantity'])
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

export default AmazonListFile
