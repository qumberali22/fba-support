import { connect } from 'react-redux';

import AddStrategyForm from '../../components/reprice/Grid.jsx';
import * as actions from '../../actions/reprice';

const mapStateToProps = ({ reprice, current_user: currentUser }) => ({ ...reprice, currentUser });

export default connect(mapStateToProps, actions, null, { forwardRef: true })(AddStrategyForm);
