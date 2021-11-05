import React, { useEffect } from 'react';
import { Drawer, Row, Col, Checkbox, Button } from 'antd'
import { amazonCheckList, amazonCheckListWithIndex } from '../../../constants/amazonCheckList'

const warPandeWch = console.log.bind(console, 'Select List: ')

const SelectList = (props) => {
  const { openListDrawer, close } = props || {}
  useEffect(() => {
    warPandeWch('Use Effect Runs ', { amazonCheckList: amazonCheckList.length })
  }, [])


  const onChange = (checkedValue) => {
    warPandeWch({ checkedValue })
  }



  return (

    <Drawer
      title="Select Fields For File"
      closable={true}
      style={{ marginTop: 55 }}
      width="65%"
      placement="right"
      onClose={close}
      visible={openListDrawer}
      destroyOnClose={true}
    >
      {/* <Checkbox.Group style={{ width: '100%' }} onChange={() => warPandeWch('this is the check')} defaultValue={amazonCheckList}> */}
      <Checkbox.Group style={{ width: '100%' }} onChange={onChange} defaultValue={amazonCheckList}>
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
      <div style={{ textAlign: 'center' }}>
        <Button
          type="primary"
          onClick={() => warPandeWch('the submit button was clicked')}
        >
          Download File
        </Button>
      </div>
    </Drawer>
  )
}

export default SelectList

