import React from 'react';
import { connect } from 'react-redux';
import { Elements, StripeProvider } from 'react-stripe-elements';
import PaymentForm from '../components/payment/PaymentForm.jsx';
import * as actions from '../actions/payment';
import { getShipmentInvoiceSettingDetails, convertImgToBase64 } from '../actions/affiliateAccountSettings';
import { withRouter } from 'react-router';

class PaymentContainer extends React.Component {
    render() {
        return (
            <div key='1' style={{ height: '100%' }}>
                <StripeProvider apiKey={process.env.STRIPE_PUBLISHABLE_KEY}>
                    <div className="example" style={{ height: '100%' }}>
                        <Elements>
                            <PaymentForm paymentFormProps={this.props} />
                        </Elements>
                    </div>
                </StripeProvider>
            </div>
        );
    }
}

const mapStateToProps = ({ payment, current_user, affiliateAccountSettings }) => ({ payment, current_user, affiliateAccountSettings });

export default connect(mapStateToProps, { ...actions, getShipmentInvoiceSettingDetails, convertImgToBase64 }, null, { forwardRef: true })(PaymentContainer);

