import React from 'react';
import { Tooltip, Icon, PageHeader, Modal, Select, Col, Radio, Spin, Button, Pagination, Card } from 'antd';

const { confirm } = Modal;

class Settings extends React.Component {
  state = {
    isRepricerLive: false
  }

  componentDidMount() {
    this.props.getRepricerStatus();
  }
 
  handleDeleteStrategy = () => {
    const instance = this;
    confirm({
      title: 'Delete Strategy',
      content: `Do you really want to Delete Strategy '${name}'?`,
      okText: 'Yes',
      cancelText: 'No',
      onOk() {
        // instance.props.deleteStrategy(_id);
      },
      onCancel() {
      },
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
    // const { isRepricerLive } = this.state;
    const { repricerEnabled, isRepricerLive } = this.props.Setting;

    return (
      <div id='mainDivForRepriceModule' style={{ height: 'calc(100% - 43px)', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Reprice -> Settings'
        />
        <div className='ag-theme-balham' style={{ height: '100%', padding: '10px', marginBottom: '10px' }}>
        <Card
          style={{
            boxShadow: `${repricerEnabled ? 'deepSkyBlue' : 'grey'} -4px -1px 1px`,
            borderRadius: '10px'
          }}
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
            <div style={{ paddingTop: '30px' }}>
              <h3 style={{ color: 'deepskyblue' }} >Repricer is Enabled</h3>
              <h6>Repricer will Reprice your Products.</h6>
            </div>
            :
            <div style={{ paddingTop: '30px' }}>
              <h3 style={{ color: 'grey' }} >Repricer is Disabled</h3>
              <h6>Repricer will not Reprice your Products.</h6>
            </div>
          }
        </Card>



          {/* <Select defaultValue='2' style={{ width: '70px'}}>
            <Select.Option value='1'>1</Select.Option>
            <Select.Option value='2'>2</Select.Option>
            <Select.Option value='3'>3</Select.Option>
            <Select.Option value='4'>4</Select.Option>
            <Select.Option value='5'>5</Select.Option>
            <Select.Option value='6'>6</Select.Option>
            <Select.Option value='7'>7</Select.Option>
            <Select.Option value='8'>8</Select.Option>
            <Select.Option value='9'>9</Select.Option>
            <Select.Option value='10'>10</Select.Option>
            <Select.Option value='11'>11</Select.Option>
            <Select.Option value='12'>12</Select.Option>
          </Select>

          <Radio.Group defaultValue='am'>
            <Radio value='am'>AM</Radio>
            <Radio value='pm'>PM</Radio>
          </Radio.Group> */}



          <Card
            style={{
              marginTop: '15px',
              boxShadow: `${isRepricerLive ? 'deepSkyBlue' : 'grey'} -4px -1px 1px`,
              borderRadius: '10px'
            }}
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
              <div style={{ paddingTop: '30px' }}>
                <h3 style={{ color: 'deepskyblue' }} >Repricing is in LIVE MODE</h3>
                <h6>Prices will directly update on Amazon When a competitor changes their prices. Click here to see all the price changes.</h6>
              </div>
              :
              <div style={{ paddingTop: '30px' }}>
                <h3 style={{ color: 'grey' }} >Repricing is in TEST MODE.</h3>
                <h6>You can see update prices on Suggestions page and confirm to update on Amazon. Click here to see all the price suggestions.</h6>
              </div>
            }
          </Card>



        </div>
      </div>
    )
  }
}

export default Settings;
