import React from 'react';
import { Drawer, Button } from 'antd';

const InvoicePdfPreview = (props) => {
  const {
    closeDrawer,
    isPdfDrawerVisible,
    invoicePdf,
    drawerTitle
  } = props;
  return (
    <div>
      <Drawer
        style={{
          marginTop: '55px',
        }}
        maskClosable={false}
        bodyStyle={{ height: 'calc(100% - 55px)' }}
        title={`Invoice PDF for ${drawerTitle}`}
        width='50%'
        onClose={closeDrawer}
        visible={isPdfDrawerVisible}>
          <div id='mainDivForCombinedOrderInvoicePdfPreview' style={{ height: 'calc(100% - 110px)' }}>
            <iframe src={ invoicePdf } type='application/pdf' style={{
                overflow: 'auto',
                width: '100%',
                height: '100%'
              }} internalinstanceid='30' >
            </iframe>
          </div>
          <div
            style={{
              height: '110px',
              position: 'absolute',
              right: 0,
              bottom: 0,
              width: '100%',
              borderTop: '1px solid #e9e9e9',
              padding: '10px 16px',
              background: '#fff',
              textAlign: 'right',
            }}>
            <Button icon='dollar' type="primary">
              Charge
            </Button>
          </div>
        </Drawer>
    </div>
  );
};

export default InvoicePdfPreview;