import React, { useEffect } from "react";
import { Table, Button, Tooltip, Popconfirm } from 'antd';

const getCompetitionTypeText = (value) => {
  if (value === 'onlyLowest') return 'Only Lowest';
  if (value === 'onlyBuyBox') return 'Only Buy Box';
  if (value === 'binarySearch') return 'Machine Learning I';
  if (value === 'algVersionII') return 'Machine Learning II';
}

const EnabledRePricer = ({
  currentUser,
  getRepricerStatus,
  disableRepricer,
  enableRepricer,
  setRepricerMode,
  getStrategies,
  Strategies,
  assignToDefault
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
    getStrategies();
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

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      width: 210,
      key: 'name',
    },
    {
      title: 'Competition Type',
      dataIndex: 'competitionType',
      key: 'competitionType',
      render: (text) => getCompetitionTypeText(text)
    },
    {
      title: 'Actions',
      render: (text, { commonStrategy, _id, userId }) => {
        return (
          <Popconfirm
            title={`Do you want to ${commonStrategy ? 'deselect' : 'assign'} all products?`}
            placement='left'
            disabled={!is_repricer_enabled}
            onConfirm={() =>
              assignToDefault({
                strategyId: _id,
                userId: id,
                assignToAllProducts: !commonStrategy
              })
                .then(() => setTimeout(() => getStrategies(), 100))}>
            <Tooltip title={commonStrategy ? 'Remove from all Products' : 'Assign to all Products'}>
              <Button
                disabled={!is_repricer_enabled}
                size='small'
                icon={commonStrategy ? 'close-circle' : 'check-circle'}
              />
            </Tooltip>
          </Popconfirm>
        )
      }
    }
  ];


  return (
    <div className="p-20">
      <div className="mr-10" style={{ display: 'flex' }}>
        <div>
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
        <div className="col-6">
          <h1 className="guidelist-h2">Choose Strategy</h1>
          <Table
            loading={Strategies?.fetching}
            dataSource={(Strategies?.strategies || []).sort((a ,b) => b.commonStrategy - a.commonStrategy)}
            columns={columns}
            pagination={false}
            size='small'
            rowClassName={({ commonStrategy }) => commonStrategy && 'row-active'}
          />
        </div>
      </div>
    </div>
  );
};

export default EnabledRePricer;
