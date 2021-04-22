import React from 'react';
import { Icon, PageHeader, Modal, Radio, Spin, Card, Divider } from 'antd';

class Settings extends React.Component {
  state = {
    showSyncSpin: false
  }

  handleRepricerStatusChange = (value) => {
    if (value === 'disable') {
      this.props.disableRepricer();
    } else if (value === 'enable') {
      this.props.enableRepricer(this.props.currentUser);
    }
  }

  handleRepricerModeChange = (value) => {
    this.props.setRepricerMode(this.props.currentUser.id, value);
  }

  render() {
    const { currentUser, Setting } = this.props;
    const { is_repricer_enabled, is_repricer_live } = currentUser;

    return (
      <div id='mainDivForRepriceModule' style={{ height: '100%'/*'calc(100% - 43px)'*/, marginLeft: '-20px', marginRight: '-20px' }}>

        <Spin spinning={Setting.fetching} tip="Processing..." indicator={<Icon type="loading" style={{ fontSize: 24 }} spin />}>
          <PageHeader
            style={{ height: '54px' }}
            title='Settings'
          />
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px', marginBottom: '10px' }}>
            <Divider style={{ margin: '0px' }} />
            <Card
              bordered={false}>
              <Radio.Group
                onChange={(e) => this.handleRepricerStatusChange(e.target.value)}
                value={is_repricer_enabled ? 'enable' : 'disable'}>
                <Radio.Button value='enable' style={is_repricer_enabled ? { backgroundColor: 'deepskyblue', color: 'white' } : { color: 'deepskyblue', borderColor: 'deepskyblue' }}>
                  Enable
              </Radio.Button>
                <Radio.Button value='disable' style={is_repricer_enabled ? { color: 'grey', borderColor: 'grey' } : { backgroundColor: 'grey', color: 'white' }}>
                  Disable
              </Radio.Button>
              </Radio.Group>

              {is_repricer_enabled ?
                <div style={{ paddingTop: '15px' }}>
                  <h3 style={{ color: 'deepskyblue' }} >Repricer is Enabled</h3>
                  <h6 style={{ marginTop: '-10px' }}>(Repricer will Reprice your Products.)</h6>
                </div>
                :
                <div style={{ paddingTop: '15px' }}>
                  <h3 style={{ color: 'grey' }} >Repricer is Disabled</h3>
                  <h6 style={{ marginTop: '-10px' }}>(Repricer will not Reprice your Products.)</h6>
                </div>
              }
            </Card>
            <Divider style={{ margin: '0px' }} />
            <Card
              bordered={false}>
              <Radio.Group
                onChange={(e) => this.handleRepricerModeChange(e.target.value)}
                value={is_repricer_live ? 'live' : 'test'}
              >
                <Radio.Button value='live' style={is_repricer_live ? { backgroundColor: 'deepskyblue', color: 'white' } : { color: 'deepskyblue', borderColor: 'deepskyblue' }}>
                  Live
              </Radio.Button>
                <Radio.Button value='test' style={is_repricer_live ? { color: 'grey', borderColor: 'grey' } : { backgroundColor: 'grey', color: 'white' }}>
                  Test
              </Radio.Button>
              </Radio.Group>

              {is_repricer_live ?
                <div style={{ paddingTop: '15px' }}>
                  <h3 style={{ color: 'deepskyblue' }} >Repricing is in LIVE MODE</h3>
                  <h6 style={{ marginTop: '-10px' }} >(Prices will directly update on Amazon When a competitor changes their prices.)</h6>
                </div>
                :
                <div style={{ paddingTop: '15px' }}>
                  <h3 style={{ color: 'grey' }} >Repricing is in TEST MODE.</h3>
                  <h6 style={{ marginTop: '-10px' }} >(You can see update prices on Suggestions page and confirm to update on Amazon.)</h6>
                </div>
              }
            </Card>
            <Divider style={{ margin: '0px' }} />
          </div>
        </Spin>
      </div>
    )
  }
}

export default Settings;
