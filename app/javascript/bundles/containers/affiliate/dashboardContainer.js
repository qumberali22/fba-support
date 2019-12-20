import { connect } from 'react-redux';
import Stats from '../../components/dashboard/Stats';
import * as actions from '../../actions/affiliate';

const mapStateToProps = ({ affiliate }) => ({
  ...affiliate
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Stats);
