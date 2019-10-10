import React from 'react';

import CatalogJobsContainer from './catalogJobContainer';
import CatalogListingsContainer from './processedCatalogMainContainer';

class CentralCatalogContainerGrid extends React.Component {
    render(){
        return (
            <div key='1' style={{height:'100%', overflowY: 'auto', overflowX: 'hidden'}}>
                <div key='2' style={{height:'100%'}}>
                    <CatalogJobsContainer />
                </div>
                <div key='3' style={{height:'100%'}}>
                    <CatalogListingsContainer />
                </div>
            </div>
        );
    }
}


export default CentralCatalogContainerGrid;