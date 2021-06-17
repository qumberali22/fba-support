import React from 'react';
import { Select, DatePicker } from 'antd';

const { Option } = Select;

class CustomDropDown extends React.Component {
  constructor(props) {
    super(props);
  }

  selectInventoryAction = (inventoyAction) => {
    const { setValue } = this.props;
    setValue(inventoyAction);
  }

  render() {
    const { value } = this.props;
    return (
      <div>
        <Select size='small' value={value} style={{ width: '160px' }} onChange={this.selectInventoryAction} getPopupContainer={trigger => trigger.parentNode}>
          <Option value='PUT_TO_STORAGE'>PUT TO STORAGE</Option>
          <Option value='DISPOSE'>DISPOSE</Option>
          <Option value='SHIP_BACK'>SHIP BACK</Option>
        </Select>
      </div>
    );
  }
}

export default CustomDropDown;