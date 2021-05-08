import { connect } from 'react-redux';
import Grid from '../../components/purchaseOrders/JournalGrid';
import * as actions from '../../actions/purchaseOrders/journal';

const mapStateToProps = ({
  journal
}) => (journal)



export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);

