import React, { Fragment, useState } from 'react';
import { Checkbox, Row, Col, Button } from 'antd'
import { amazonCheckList, amazonCheckListWithIndex } from '../../../constants/amazonCheckList'

const warPandeWch = console.log.bind(console, "Amazon List File: ")
const AmazonListFile = (props) => {
  const [unCheckedAmazonElements, setUnCheckedAmazonElements] = useState([])
  const { close, tabChange, setAmazonValues } = props || {}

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
    setUnCheckedAmazonElements(unCheckedArray)
    setAmazonValues(unCheckedArray)
  }

  return (
    <Fragment>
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

      </Checkbox.Group>

      <div
        style={{

          height: 'calc(100% - 44rem)',
          display: 'flex',
          justifyContent: 'flex-end',
          // marginTop: '23rem',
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
          // onClick={() => warPandeWch('the submit button was clicked: ', { unCheckedAmazonElements })}
          onClick={() => tabChange({ key: "walmart", unCheckedAmazonElements, closeDrawer: false })}
        >
          Save Amazon File
        </Button>
      </div>
    </Fragment>
  )
}

export default AmazonListFile