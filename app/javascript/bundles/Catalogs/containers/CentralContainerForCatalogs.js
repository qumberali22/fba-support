import React from 'react';

import CatalogJobsContainer from './catalogJobContainer';
import CatalogListingsContainer from './processedCatalogMainContainer';

class CentralCatalogContainerGrid extends React.Component {
    render(){
        return (
            <div style={{height:'100%', overflowY: 'auto', overflowX: 'hidden'}}>
                <div style={{height:'100%'}}>
                    <CatalogJobsContainer />
                </div>
                <div style={{height:'100%'}}>
                    <CatalogListingsContainer />
                </div>
            </div>
        );
    }
}


export default CentralCatalogContainerGrid;