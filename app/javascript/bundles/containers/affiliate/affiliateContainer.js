import { connect } from 'react-redux';
import Grid from '../../components/affiliate/UsersGrid';
import * as actions from '../../actions/affiliate';

const mapStateToProps = ({
  affiliate
}) => ({
  affiliate
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
