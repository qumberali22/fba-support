import React from 'react';
import { DatePicker } from 'antd';
import moment from 'moment';

class ReactDatePicker extends React.Component {
    constructor(props) {
        super(props);
    }

    selectDate = (updatedDate) => {
        const {setValue} = this.props;
        setValue(updatedDate);
    }

    render() {
      const { value } = this.props;
      return (
        <div>
          <DatePicker
            style={{width:180}} 
            size='small' 
            allowClear={false} 
            value={value ? moment(value) : null} 
            format='LL'
            onChange={this.selectDate}/>
        </div>
      );
    }
}

export default ReactDatePicker