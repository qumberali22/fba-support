import React, { useState } from 'react'
import { Checkbox, Row, Col, Button } from 'antd';
import { walamartCheckList } from '../../../constants/walmartCheckList';

const warPandeWch = console.log.bind(console.Console, 'Walmart CheckList: ');


const WalmartCheckList = (props) => {

  const [unCheckedArray, setUnCheckedArray] = useState([]);

  warPandeWch({ props })

  const walamartCheckListHandler = (checkedValues) => {
    let unCheckedArray = []

    warPandeWch({ checkedValues })

    walamartCheckList.forEach((item) => {
      if (!checkedValues.includes(item)) {
        warPandeWch({ item })
        unCheckedArray.push(item)
      }
    })

    warPandeWch('Unchecked Array: ', { unCheckedArray })
  }

  return (
    <Checkbox.Group style={{ width: '100%' }} defaultValue={walamartCheckList} onChange={walamartCheckListHandler}>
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
      <div style={{ textAlign: 'center' }}>
        <Button
          type="primary"
          onClick={() => warPandeWch('the walmart file is clicked')}
        >
          Download Walmart File
        </Button>
      </div>
    </Checkbox.Group>

  )

}

export default WalmartCheckList;