import { connect } from 'react-redux';
import Grid from '../components/marketPlaceSettings/Grid.jsx';
import * as actions from '../actions/marketPlaceSettings';
import * as listerUploadActions from '../actions/lister/upload';

const mapStateToProps = ({ marketPlaceSettings, upload }) => (marketPlaceSettings, upload);

export default connect(mapStateToProps, { ...actions, ...listerUploadActions }, null, { forwardRef: true })(Grid);
