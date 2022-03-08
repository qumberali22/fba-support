import React from 'react';
import UploadPurchaseOrderContainer from './newPurchaseOrderContainers/uploadPurchaseOrderContainer.jsx';
import SimplePurchaseOrderContainer from './newPurchaseOrderContainers/simplePurchaseOrderContainer.jsx';
import PendingPurchaseOrderContainer from './newPurchaseOrderContainers/pendingPurchaseOrderContainer.jsx';

class NewPurchaseOrdersContainer extends React.Component {
    render(){
        return (
            <div style={{ height:'100%', paddingRight: '20px', overflowY: 'scroll' }}>
                <div key='1' style={{ height:'460px' }}>
                    <UploadPurchaseOrderContainer />
                </div>
                <div key='2' style={{ height:'800px', marginTop: '35px' }}>
                    <SimplePurchaseOrderContainer />
                </div>
                <div key='3' style={{ height:'800px', marginTop: '25px' }}>
                    <PendingPurchaseOrderContainer />
                </div>
            </div>
        );
    }
}


export default NewPurchaseOrdersContainer;