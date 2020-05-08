import React from 'react';
import { PageHeader, List, Input } from 'antd';

const data = [
  {header:'Polybag', value:'0.46'},
  {header:'Taping', value:'0.22'},
  {header:'Bundle', value:'0.46'},
  {header:'Bubble Wrap', value:'0.80'},
  {header:'Labelling', value:'0.34'},
  {header:'Pallete Charges', value:'15'},
  {header:'Pallete Label Charges', value:'(4 * 0.34)'},
  {header:'Box Label Charges', value:'0.34'},
  {header:'Mix 2D Label Charges', value:'0.34'},
  {header:'Warehouse Charges', value:'2'},
  {header:'Sold As Set Charges', value:'0.18'}
];

class InvoiceSettings extends React.Component {

  render() {
    return (
      <div style={{height:'100%'}}>
        <PageHeader
          style={{ height: '54px' }}
          title='Invoice Settings'
        />
        <div style={{ height: 'calc(100% - 54px)', marginTop: 15, overflowY: 'auto' }}>
          <List
            style={{backgroundColor: 'white'}}
            bordered
            itemLayout='horizontal'
            dataSource={data}
            renderItem={item => (
              <List.Item actions={[<Input addonBefore='$' value={item.value} disabled/>]}>
                {item.header}
              </List.Item>
            )}
          />
        </div>
      </div>
    );
  }
}

export default InvoiceSettings;



