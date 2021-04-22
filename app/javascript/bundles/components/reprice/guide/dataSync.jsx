import React, { Component } from "react";
import Checked from "../../../../../assets/images/guide/checked.svg";
import WaitIcon from "../../../../../assets/images/guide/waitIcon.svg";
export class dataSync extends Component {
  render() {
    const { currentUser } = this.props;
    const { is_repricer_data_synced } = currentUser;

    return (
      <div className="p-20">
        <div className="data-sync">
          <h2 className="h2-sync">
            {is_repricer_data_synced
              ? "Data Synchronized Successfully!"
              : "Data is being Synchronized"}
          </h2>
          <img
            className="mx-100 mb-10"
            src={is_repricer_data_synced ? Checked : WaitIcon}
          />
          {!is_repricer_data_synced && (
            <p className="sync-p">
              Congratulations! Repricer is active successfully. Sales.Support is
              synchronizing your data. Please wait up-to 30 minutes for the
              updates and successful integration.
            </p>
          )}
          <p className="sync-p">
            If you face any issues, Please reach out to support team.
          </p>
        </div>
      </div>
    );
  }
}

export default dataSync;
