import { connect } from 'react-redux';
import Grid from '../components/referalUsers/Grid';
import * as actions from '../actions/referalUsers';

const mapStateToProps = ({ referalUsers, currentUser }) => ({
    ...referalUsers,
    currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
