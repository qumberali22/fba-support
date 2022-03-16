import { connect } from "react-redux";
// import Grid from '../../components/affiliate/UsersGrid.jsx';
import Grid from '../../components/companies/Grid.jsx';
import * as actions from '../../actions/company';
import AddressForm from "../../components/companies/AddressForm.jsx";

const mapStateToProps = ({ companies, currentUser }) => ({
  companies,
  currentUser
});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(
  Grid
);
