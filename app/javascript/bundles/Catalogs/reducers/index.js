import { combineReducers } from 'redux';
import processedCatalogs from './processedCatalogs';
import processingCatalogs from './catalogInProcesses';
import catalogJobs from './catalogJobs';
import InvalidCatalogs from './catalogWithErrors';

export default combineReducers({
    InvalidCatalogs,
    catalogJobs,
    processingCatalogs,
    processedCatalogs
});
