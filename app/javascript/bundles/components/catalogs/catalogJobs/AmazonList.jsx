import React from 'react';
import { Checkbox, Row, Col, Button } from 'antd'
import { amazonCheckList, amazonCheckListWithIndex } from '../../../constants/amazonCheckList'

const warPandeWch = console.log.bind(console, "Amazon List File: ")
const AmazonListFile = (props) => {
  warPandeWch({ props })

  const listFileHandler = (checkedValue) => {
    warPandeWch({ checkedValue })

    let unCheckedArray = []

    warPandeWch({ checkedValue })

    amazonCheckList.forEach((item) => {
      if (!checkedValue.includes(item)) {
        warPandeWch({ item })
        unCheckedArray.push(item)
      }
    })

    warPandeWch('Unchecked Array: ', { unCheckedArray })

  }

  return (
    <Checkbox.Group style={{ width: '100%' }} defaultValue={amazonCheckList} onChange={listFileHandler}>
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
      <div style={{ textAlign: 'center' }}>
        <Button
          type="primary"
          onClick={() => warPandeWch('the submit button was clicked')}
        >
          Download Amazon File
        </Button>
      </div>

    </Checkbox.Group>
  )
}

export default AmazonListFile