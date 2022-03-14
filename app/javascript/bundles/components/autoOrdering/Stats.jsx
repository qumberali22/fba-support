import React from 'react';
import { Spin, DatePicker, Modal, Typography, Input, notification } from 'antd';
import moment from 'moment';
import { List } from 'antd';

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;
const defaultValue = [ moment().subtract(7, 'days'), moment() ]
class Stats extends React.Component {
  state = {
    isVacationStatusModalVisible: false,
    reason: '',
    link: ``
  }
  componentDidMount() {
    const { getStats, currentUser: { id, cunsumer_key }, getVacationStatus } = this.props || {};
    getStats(defaultValue);
    if (cunsumer_key) {
      getVacationStatus(cunsumer_key).then(({payload}) => {
        const { vacation_mode, reason } = payload;
        if (vacation_mode) {
          if (reason === 'You have 2 pending 2-STEP invoices') {
            this.setState({
              isVacationStatusModalVisible: true,
              reason,
              link: '/react/two_step_invoices?status=notPaid'
            });
          } else if (reason === 'You don’t have any active purchasing account') {
            this.setState({
              isVacationStatusModalVisible: true,
              reason,
              link: '/react/auto_ordering?tab=buyingAccounts'
            });
          } else if (reason === 'You don’t have any credit card attached to your account') {
            this.setState({
              isVacationStatusModalVisible: true,
              reason,
              link: '/react/auto_ordering?tab=creditCard'
            });
          } else {
            this.setState({
              isVacationStatusModalVisible: true,
              reason: reason || "Enabled By User",
              link: '/react/lister/upload'
            });
          }
        }
      })
    } else {
      notification.warning({
        message: 'Warning',
        description: 'No Walmart Account Found',
        top: 65
      });
    }
  }
  handleChangeRange = (range) => {
    const { getStats } = this.props || {};
    const startDate = range[0].format();
    const endDate = range[1].format();
    getStats([startDate, endDate]);
  }
  handleCancelVacationStatusModal = () => {
    this.setState({isVacationStatusModalVisible: false});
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
    const { isVacationStatusModalVisible, reason, link } = this.state;
    return (
      <div id='main-div-auto-ordering-upload' style={{ height: '100%', marginLeft: '-8px', marginRight: '-8px' }}>
        <div className="ag-theme-balham" style={{ height: 'calc(100% - -1px)', padding: '10px', paddingTop: 0 }}>
          <Spin style={{ height: '100%'}} tip="Loading ..." spinning={false}>
            <div style={{ height: '100%', paddingTop: '10px', overflowY: 'auto' }}>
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
        <Modal 
          title="Vacation Status"
          visible={isVacationStatusModalVisible}
          style={{ width: '45%' }}
          bodyStyle={{ backgroundColor: 'rgb(240, 242, 245)' }}
          width='45%'
          height= '10%'
          maskClosable={false}
          footer={null}
          destroyOnClose={true}
          onCancel={() => this.handleCancelVacationStatusModal()}
        >
          <div style={{ display: "block", alignItems: "center", justifyContent: "center" }}>
            <div>
              <Title level={4} style={{ fontSize: "initial"}} >Vacation mode on your Account is enable due to following Reason:</Title>
            </div>
            <div style={{ marginTop: "20px" }}>
              <Text >1: {reason}, </Text>
              <a target='_blank' href={link}>
                Click here to Review and Fix.
              </a>
            </div>
          </div>
        </Modal>
      </div>
    );
  }
}

export default Stats;
