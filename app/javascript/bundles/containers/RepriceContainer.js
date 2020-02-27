import { connect } from 'react-redux';

import Grid from '../components/reprice/Grid.jsx';
import * as actions from '../actions/reprice';

const mapStateToProps = ({ reprice }) => (reprice);

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
