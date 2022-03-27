import { connect } from 'react-redux';
import * as actions from '../../actions/lister/restrictedBrands';
import Grid from '../../components/lister/RestrictedBrands.jsx';

const mapStateToProps = ({ restrictedBrands, currentUser }) => ({ ...restrictedBrands, currentUser });


export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
