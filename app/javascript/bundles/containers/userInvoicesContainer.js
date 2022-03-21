import { connect } from 'react-redux';
import Grid from '../components/userInvoices/Grid.jsx';
import * as actions from '../actions/userInvoices';
import { getShipmentInvoiceSettingDetails, convertImgToBase64 } from '../actions/affiliateAccountSettings';

const mapStateToProps = ({ userInvoices, affiliateAccountSettings }) => ({ userInvoices, affiliateAccountSettings });

export default connect(mapStateToProps, { ...actions, getShipmentInvoiceSettingDetails, convertImgToBase64 }, null, { forwardRef: true })(Grid);
