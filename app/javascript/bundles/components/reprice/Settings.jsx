import React from 'react';
import { Icon, PageHeader, Modal, Radio, Spin, Card, Divider } from 'antd';

class Settings extends React.Component {
  state = {
    showSyncSpin: false
  }

  componentDidMount() {
    this.props.isDataSyncedForSettingPage()
      .then(() => {
        if (this.props.Setting.dataSynced === true) {
          this.props.getRepricerStatus();
        } else if (this.props.Setting.dataSynced === false) {
          this.setState({ showSyncSpin: true });
        }
      });
  }

  handleRepricerStatusChange = (value) => {
    if (value === 'disable') {
      this.props.disableRepricer();
    } else if (value === 'enable') {
      this.props.enableRepricer(this.props.currentUser);
    }
  }

  handleRepricerModeChange = (value) => {
    this.props.setRepricerMode(this.props.currentUser._id, value);
  }

  render() {
    const { repricerEnabled, isRepricerLive, fetching } = this.props.Setting;
    const { showSyncSpin } = this.state;

    return (
      <div id='mainDivForRepriceModule' style={{ height: '100%'/*'calc(100% - 43px)'*/, marginLeft: '-20px', marginRight: '-20px' }}>
      <Spin
        style={{ color: 'red', fontSize: 16 }}
        tip="We are setting up Repricer's Data. It may take up to 30 minutes. Please come back later."
        spinning={showSyncSpin}
        indicator={<div style={{margin: '-60px'}} ><Icon type="info-circle" style={{ fontSize: 60, color: 'red' }} /></div>}
      >

        <Spin spinning={fetching} tip="Processing..." indicator={<Icon type="loading" style={{ fontSize: 24 }} spin />}>
          <PageHeader
            style={{ height: '54px' }}
            title='Settings'
          />
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px', marginBottom: '10px' }}>
          <Divider style={{ margin: '0px' }}/>
          <Card
            bordered={false}
            // style={{
            //   boxShadow: `${repricerEnabled ? 'deepSkyBlue' : 'grey'} -4px -1px 1px`,
            //   borderRadius: '10px'
            // }}
          >
            <Radio.Group
              onChange={(e) => this.handleRepricerStatusChange(e.target.value)}
              value={repricerEnabled ? 'enable' : 'disable'}
            >
              <Radio.Button value='enable' style={repricerEnabled ? { backgroundColor: 'deepskyblue', color: 'white' } : { color: 'deepskyblue', borderColor: 'deepskyblue' }}>
                Enable
              </Radio.Button>
              <Radio.Button value='disable' style={repricerEnabled ? { color: 'grey', borderColor: 'grey' } : { backgroundColor: 'grey', color: 'white' }}>
                Disable
              </Radio.Button>
            </Radio.Group>

            {repricerEnabled ?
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
            bordered={false}
            // style={{
            //   marginTop: '15px',
            //   boxShadow: `${isRepricerLive ? 'deepSkyBlue' : 'grey'} -4px -1px 1px`,
            //   borderRadius: '10px'
            // }}
          >
            <Radio.Group
              onChange={(e) => this.handleRepricerModeChange(e.target.value)}
              value={isRepricerLive ? 'live' : 'test'}
            >
              <Radio.Button value='live' style={isRepricerLive ? { backgroundColor: 'deepskyblue', color: 'white' } : { color: 'deepskyblue', borderColor: 'deepskyblue'  }}>
                Live
              </Radio.Button>
              <Radio.Button value='test' style={isRepricerLive ? { color: 'grey', borderColor: 'grey' } : { backgroundColor: 'grey', color: 'white' }}>
                Test
              </Radio.Button>
            </Radio.Group>

            {isRepricerLive ?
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
          <Divider style={{ margin: '0px' }}/>
          </div>
        </Spin>
      </Spin>
      </div>
    )
  }
}

export default Settings;
