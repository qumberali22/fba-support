import { connect } from 'react-redux';
import Grid from '../components/marketPlaceSettings/Grid.jsx';
import * as actions from '../actions/marketPlaceSettings';

const mapStateToProps = ({ marketPlaceSettings }) => (marketPlaceSettings);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
