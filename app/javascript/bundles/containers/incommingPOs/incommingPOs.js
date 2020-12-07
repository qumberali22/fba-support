import { connect } from "react-redux";
import IncommingPOsComponent from "../../components/incommingPOs/incommingPOs";
import * as actions from "../../actions/incommingPOs/incommingPOs";

const mapStateToProps = ({ incommingPOs }) => incommingPOs;

export default connect(mapStateToProps, actions, null, { forwardRef: true })(IncommingPOsComponent);
