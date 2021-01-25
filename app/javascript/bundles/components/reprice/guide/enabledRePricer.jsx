import React, { useEffect } from "react";
const EnabledRePricer = ({
  currentUser,
  getRepricerStatus,
  disableRepricer,
  enableRepricer,
  setRepricerMode,
}) => {
  const [disable, setDisabed] = React.useState(false);
  const [test, setTest] = React.useState(false);

  const {
    is_repricer_data_synced,
    id,
    is_repricer_live,
    is_repricer_enabled,
  } = currentUser;

  useEffect(() => {
    if (is_repricer_data_synced) {
      getRepricerStatus();
    }
  }, [is_repricer_data_synced]);

  useEffect(() => {
    setDisabed(!is_repricer_enabled);
  }, [is_repricer_enabled]);

  useEffect(() => {
    setTest(!is_repricer_live);
  }, [is_repricer_live]);

  const handleActive = () => {
    setDisabed(true);
    disableRepricer(currentUser);
  };

  const handleDisable = () => {
    setDisabed(false);
    enableRepricer(currentUser);
  };

  const handleLive = () => {
    setTest(false);
    setRepricerMode(id, "live");
  };

  const handleTest = () => {
    setTest(true);
    setRepricerMode(id, "test");
  };

  return (
    <div className="p-20">
      <div className="mr-10">
        <h1 className="guidelist-h2">Turn On Re-Pricer</h1>
        <div className="">
          <div className="inline-switch">
            <div
              className={disable === true ? "disable" : "enable"}
              onClick={handleDisable}
            >
              <a className="">Enable</a>
            </div>
            <div
              className={disable === false ? "disable" : "enable"}
              onClick={handleActive}
            >
              <a className="" onClick={handleActive}>
                Disable
              </a>
            </div>
          </div>
        </div>
        <h1 className="repricer-heading">
          Repricer is {disable === true ? "Disabled" : "Enable"}
        </h1>
        <p className="repricer-p">(Repricer will Reprice your Products.)</p>
        <div className="">
          <div className="inline-switch">
            <div
              className={test === true ? "disable" : "enable"}
              onClick={handleLive}
            >
              <a className="">Live</a>
            </div>
            <div
              className={test === false ? "disable" : "enable"}
              onClick={handleTest}
            >
              <a className="">Test</a>
            </div>
          </div>
        </div>
        <h1 className="repricer-heading">
          Repricing is in {test === false ? "Live" : "Test"} MODE
        </h1>
        <p className="repricer-p">
          (Prices will directly update on Amazon When a competitor changes their
          prices.)
        </p>
      </div>
    </div>
  );
};

export default EnabledRePricer;
