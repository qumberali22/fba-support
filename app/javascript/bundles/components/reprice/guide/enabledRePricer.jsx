import React from "react";
const EnabledRePricer = () => {
  const [disable, setDisabed] = React.useState(false);
  const [test, setTest] = React.useState(false);
  const handleActive = () => {
    setDisabed(true);
  };
  const handleDisable = () => {
    setDisabed(false);
  };
  const handleLive = () => {
    setTest(false);
  };
  const handleTest = () => {
    setTest(true);
  };
  return (
    <section>
      <div className="mt-30">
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
    </section>
  );
};

export default EnabledRePricer;
