import React, { Component } from "react";
import Checked from "../../../../../assets/images/guide/checked.svg";
export class dataSync extends Component {
  render() {
    return (
      <section>
        <div className="mt-30">
          <div className="data-sync">
            <h2 className="h2-sync">Data Syncrinized Successfully!</h2>
            <img className="mx-100 mb-10" src={Checked} />
            <p className="sync-p">
              Congratulations! Seller Support is successfully syncronized your
              data. Please wait up-to 24 hours for the updates and successful
              integration.
            </p>
            <p className="sync-p">
              If you fase any issues, Please reach out to support team.
            </p>
          </div>
        </div>
      </section>
    );
  }
}

export default dataSync;
