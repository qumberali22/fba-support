import React, { Component, Fragment, createRef } from 'react';
import { Tabs, Spin, Row, Col, Card, Statistic, Modal, Badge, Icon, Tooltip } from 'antd';
import IncommingGrid from './incommingPOs';
import ArrivalGrid from './Arrivals';
import { camelCase } from 'lodash';
import UnitsModal from './unitsModal';

const { TabPane } = Tabs;



class Grid extends Component {


  constructor(props) {
    super(props);
    this.changeIncommingElements = createRef();
    this.changeArrivalElements = createRef();
  }

  state = {
    openUnitsModal: false
  }

  componentDidMount() {
    const { getAddresses, getReceivingStats, getUsers, getAllUsers, } = this.props;
    getAddresses();
    getReceivingStats();
    getAllUsers();
  }

  tabChangeHandler = (key) => {
    const { getAddresses, getReceivingStats, getUsers, getArrivedData, getAllUsers, setPageNumber, setPageSize, setFilter, getCompanies } = this.props;
    setFilter('empty', true);
    if (key == 1) {
      this.changeIncommingElements.current.resetIncommingStates();
      setPageNumber(1);
      setPageSize(25)
      getAddresses();
      getAllUsers();
    } else {
      this.changeArrivalElements.current.resetArrivalStates();
      setPageNumber(1);
      setPageSize(25);
      getArrivedData();
      getAllUsers();
    }
  }

  showUnitsRecords = () => {
    const { getUnitsRecord } = this.props;
    getUnitsRecord().then((response) => {
      const { records_fetched } = response || {};
      if (records_fetched) {
        this.setState({ openUnitsModal: true })
      }
    })
  }

  closeUnitsModal = () => {
    this.setState({ openUnitsModal: false });
  }

  render() {

    const { fetchingStats, stats } = this.props || {};
    const { checked_in_pos, checked_in_today, checked_in_units, received_today } = stats || {};

    return (

      <Fragment>
        <div style={{ margin: '1rem 0', padding: '0 0.2rem' }}>
          <Spin spinning={fetchingStats} tip="Loading ....." size="small">
            <Row gutter={12}>
              <Col span={6}>
                <Card size="small" >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Statistic title="Units Arrived In (Not Received)" value={checked_in_units ? checked_in_units : 0} />
                    <Tooltip title="View Record">
                      <Icon type="info-circle" style={{ color: '#f5222d' }} onClick={() => this.showUnitsRecords()} />
                    </Tooltip>
                  </div>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="PO Arrived In (Not Received)" value={checked_in_pos ? checked_in_pos : 0} />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="Daily Received" value={received_today ? received_today : 0} />
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small">
                  <Statistic title="Daily Arrived In Units" value={checked_in_today ? checked_in_today : 0} />
                </Card>
              </Col>
            </Row>
          </Spin>
        </div>
        <div id="something" style={{ height: 'calc(100% - 87px)' }} className="what_the_hell">
          <Tabs
            defaultActiveKey="1"
            onChange={this.tabChangeHandler}
            style={{ height: '100%' }}
          >
            <TabPane tab="Incomming" key="1" className="some" >
              <IncommingGrid
                {...this.props}
                ref={this.changeIncommingElements}
              />
            </TabPane>
            <TabPane tab="Arrived In" key="2">
              <ArrivalGrid
                {...this.props}
                ref={this.changeArrivalElements}
              />
            </TabPane>
          </Tabs>
        </div>
        <UnitsModal
          {...this.state}
          {...this.props}
          closeUnitsModal={this.closeUnitsModal}
        />
        {/* <Modal
          visible
        >

        </Modal> */}
      </Fragment >
    )
  }
}

export default Grid;