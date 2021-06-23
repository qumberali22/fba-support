import React from 'react';
import { Col, Row, Spin } from 'antd';
import { DatePicker, Space } from 'antd';
import moment from 'moment';
const { RangePicker } = DatePicker;
const defaultValue = [ moment().subtract(7, 'days'), moment() ]
import { List } from 'antd';
class OrdersGrid extends React.Component {
  state = {}
  componentDidMount() {
    const { getStats } = this.props || {};
    getStats(defaultValue);
  }
  handleChangeRange = (range) => {
    const { getStats } = this.props || {};
    const startDate = range[0].format();
    const endDate = range[1].format();
    getStats([startDate, endDate]);
  }
  renderItem = (item) => {
    return (
      <>
        <List.Item>
          <div style={{display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%"}}>
            <div>{item.name}</div>
            <div>{item.value}</div>
          </div>
        </List.Item>
      </>
    )
  }
  render() {
    const { orders: { stats } } = this.props;
    return (
      <div id='main-div-auto-ordering-upload' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <div className="ag-theme-balham" style={{ height: 'calc(100% - 75px)', padding: '10px', paddingTop: 0 }}>
          <Spin style={{ height: '100%'}} tip="Loading ..." spinning={false}>
            <div style={{ height: '100%', paddingTop: '50px' }}>
              <RangePicker
                onChange={this.handleChangeRange}
                style={{marginBottom: 20}}
                defaultValue = {defaultValue}
              />
              <List
                size="large"
                bordered
                dataSource={stats}
                renderItem={this.renderItem}
              />
            </div>
          </Spin>
        </div>
      </div>
    );
  }
}

export default OrdersGrid;
