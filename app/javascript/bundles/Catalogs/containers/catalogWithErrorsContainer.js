import { connect } from 'react-redux';
import Grid from '../components/catalogWithErrors/Grid';
import * as actions from '../actions/catalogWithErrors';
import { withRouter } from 'react-router';

const mapStateToProps = ({ InvalidCatalogs }) => {
    return InvalidCatalogs;
}

export default connect(mapStateToProps, actions, null, { forwardRef: true })((withRouter(Grid)));
