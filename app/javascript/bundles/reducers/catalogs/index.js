import { combineReducers } from 'redux';
import processedCatalogs from './processedCatalogs';
import processingCatalogs from './catalogInProcesses';
import catalogJobs from './catalogJobs';
import invalidCatalogs from './catalogWithErrors';
import vendorProcessedCatalogs from './vendorProcessedCatalogs'

export default combineReducers({
    invalidCatalogs,
    catalogJobs,
    processingCatalogs,
    processedCatalogs,
    vendorProcessedCatalogs,
    currentUser: (state = {}) => state
});
