import React from "react";
import { Steps, Icon, message, Button, Spin } from "antd";
import Introduction from "./guide/introduction";
import ListGuide from "./guide/listGuide";
import EnabledRePricer from "./guide/enabledRePricer";
import StargiesImg from "../../../../assets/images/guide/Strategies.png";
import fileImg from "../../../../assets/images/guide/Products.png";
import Price from "../../../../assets/images/guide/PriceChanges.png";
import analytic from "../../../../assets/images/guide/analytics.png";
import dataSync from "./guide/dataSync";
const { Step } = Steps;
const step = [
  {
    title: "Introduction",
    icon: "profile",
    content: Introduction,
  },
  {
    title: "Strategies",
    icon: "appstore",
    content: ListGuide,
    heading: "Strategies",
    Image: StargiesImg,
    listview: [
      "BuyBox Winning Stats",
      "BuyBox Winning Stats",
      "See Min Max Prices",
      "See All the Profits through Graph",
      "Total log of Repricer",
      "Set specific duration Stats",
    ],
  },
  {
    title: "Products",
    icon: "shopping-cart",
    content: ListGuide,
    heading: "Products",
    Image: fileImg,
    listview: [
      "BuyBox Winning Stats",
      "BuyBox Winning Stats",
      "See Min Max Prices",
      "See All the Profits through Graph",
      "Total log of Repricer",
      "Set specific duration Stats",
    ],
  },
  {
    title: "Price Changes",
    icon: "bar-chart",
    content: ListGuide,
    heading: "Price Changes",
    Image: Price,
    listview: [
      "BuyBox Winning Stats",
      "BuyBox Winning Stats",
      "See Min Max Prices",
      "See All the Profits through Graph",
      "Total log of Repricer",
      "Set specific duration Stats",
    ],
  },
  {
    title: "Analytics",
    icon: "rise",
    content: ListGuide,
    heading: "Analytics",
    Image: analytic,
    listview: [
      "BuyBox Winning Stats",
      "BuyBox Winning Stats",
      "See Min Max Prices",
      "See All the Profits through Graph",
      "Total log of Repricer",
      "Set specific duration Stats",
    ],
  },
  {
    title: "Tutn On Re-pricer",
    icon: "poweroff",
    content: EnabledRePricer,
    heading: "Turn On Re-Pricer",
  },
  {
    title: "Data Syncing",
    icon: "sync",
    content: dataSync,
  },
];
class Settings extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      current: 0,
    };
  }

  componentDidMount() {
    const { is_repricer_data_synced, is_repricer_enabled } = this.props.currentUser;
    const moveToDataSync = !!is_repricer_enabled && !is_repricer_data_synced;

    if (moveToDataSync) {
      const current = (step.length - 1);
      this.setState({ current });
    }
  }

  next() {
    const current = this.state.current + 1;
    this.setState({ current });
  }

  prev() {
    const current = this.state.current - 1;
    this.setState({ current });
  }
  render() {
    const { current } = this.state;
    const { content: Content, ...rest } = step[current];
    const { Setting, currentUser } = this.props
    const { is_repricer_enabled } = currentUser;

    const dontGoToDataSync = !is_repricer_enabled && (rest.title == 'Tutn On Re-pricer');

    return (
      <div id="mainDivForRepriceModule">
        <h1 className="repricer-h1">Repricer Guide</h1>
        <Spin spinning={Setting.fetching} tip="Processing..." indicator={<Icon type="loading" style={{ fontSize: 24 }} spin />}>
        <div className="repricerGuideBox">
          <Steps current={current} labelPlacement="vertical" id="guide-stepper">
            {step.map((value, i) => (
              <Step
                key={i}
                title={value.title}
                icon={<Icon type={value.icon} />}
              />
            ))}
          </Steps>
          <div className="steps-content">
            <Content
              {...rest}
              {...this.props}
            />
          </div>
          <div className="steps-action">
            {current > 0 ? (
              <Button className="btn-prev" onClick={() => this.prev()}>
                Previous
              </Button>
            ) : (
              <Button className="btn-prev opc-0">Previous</Button>
            )}

            {current < step.length - 1 && (
              <Button
                className="btn-next"
                disabled={dontGoToDataSync}
                onClick={() => this.next()}>
                Next
              </Button>
            )}
          </div>
        </div>
        </Spin>
      </div>
    );
  }
}

export default Settings;
