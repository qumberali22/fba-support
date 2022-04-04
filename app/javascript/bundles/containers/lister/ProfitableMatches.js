import { connect } from 'react-redux';
import * as actions from '../../actions/lister/profitableMatches';
import Grid from '../../components/lister/ProfitableMatches.jsx';

const mapStateToProps = ({ profitableMatches, currentUser }) => ({ ...profitableMatches, currentUser });


export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);