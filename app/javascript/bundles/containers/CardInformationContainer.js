import React from 'react';
import { connect } from 'react-redux';
import { Elements, StripeProvider } from 'react-stripe-elements';
import { PUBLIC_KEY } from '../constants/payments';
import CardInformationForm from '../components/payment/CardInformation';
import * as actions from '../actions/payment';
import { withRouter } from 'react-router';

class CardInformation extends React.Component {
    render(){
        return (
            <div key='1' style={{height:'100%'}}>
                <StripeProvider apiKey={PUBLIC_KEY}>
                    <div className="example" style={{height:'100%'}}>
                        <Elements>
                            <CardInformationForm cardInformationProps={this.props}/>
                        </Elements>
                    </div>
                </StripeProvider>
            </div>
        );
    }
}

const mapStateToProps = ({ payment, current_user }) => ({payment,current_user});

export default connect(mapStateToProps, actions, null, { forwardRef: true })(CardInformation);

