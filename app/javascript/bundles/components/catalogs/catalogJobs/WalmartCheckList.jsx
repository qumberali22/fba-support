import React, { useState, Fragment } from 'react'
import { Checkbox, Row, Col, Button } from 'antd';
import { walamartCheckList } from '../../../constants/walmartCheckList';
// import { CallReceived } from '@material-ui/icons';

const warPandeWch = console.log.bind(console.Console, 'Walmart CheckList: ');


const WalmartCheckList = (props) => {
  const { close, tabChange, setWalmartValues } = props || {};

  const [unCheckedWalmartElements, setUnCheckedWalmartElements] = useState([]);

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

    // warPandeWch('Unchecked Array: ', { unCheckedArray })
    // tabChange({key})
    setWalmartValues(unCheckedArray)
    setUnCheckedWalmartElements(unCheckedArray)
  }

  return (
    <Fragment>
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
      </Checkbox.Group>
      <div
        style={{
          height: 'calc(100% - 44rem)',
          display: 'flex',
          justifyContent: 'flex-end',
          // marginTop: '42rem',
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
          // onClick={() => warPandeWch('the walmart file is clicked: ', { unCheckedWalmartElements })}
          onClick={() => {
            tabChange({ key: "amazon", unCheckedWalmartElements, closeDrawer: true })
          }}
        >
          Save And Close
        </Button>
      </div>
    </Fragment>
  )

}

export default WalmartCheckList;