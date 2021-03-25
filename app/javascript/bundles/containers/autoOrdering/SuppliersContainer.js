import { connect } from 'react-redux';
import Suppliers from '../../components/autoOrdering/Suppliers.jsx';
import * as actions from '../../actions/autoOrdering/suppliers.js';

const mapStateToProps = ({ upload, currentUser }) => {
  return ({ ...upload, currentUser })
};

export default connect(mapStateToProps, actions, null, { forwardRef: true })(Suppliers);
