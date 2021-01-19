import React from "react";
import { Steps, Icon, message, Button } from "antd";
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
  },
  {
    title: "Products",
    icon: "shopping-cart",
    content: ListGuide,
    heading: "Products",
    Image: fileImg,
  },
  {
    title: "Price Changes",
    icon: "bar-chart",
    content: ListGuide,
    heading: "Price Changes",
    Image: Price,
  },
  {
    title: "Analytics",
    icon: "rise",
    content: ListGuide,
    heading: "Analytics",
    Image: analytic,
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
    const { content: Content, Image, listItem, heading } = step[current];

    return (
      <div id="mainDivForRepriceModule">
        <h1 className="repricer-h1">Repricer Guide</h1>
        <div className="container">
          <div className="inner-container">
            <section>
              <Steps
                current={current}
                labelPlacement="vertical"
                id="guide-stepper"
              >
                {step.map((value, i) => (
                  <Step
                    key={i}
                    title={value.title}
                    icon={<Icon type={value.icon} />}
                  />
                ))}
              </Steps>
              <div className="steps-content">
                <Content Image={Image} listItem={listItem} heading={heading} {...this.props} />
              </div>
              <div className="steps-action">
                {current > 0 && (
                  <Button className="btn-prev" onClick={() => this.prev()}>
                    Previous
                  </Button>
                )}
                {current === step.length - 1 && (
                  <Button
                    className="btn-done"
                    onClick={() => message.success("Processing complete!")}
                  >
                    Goto Repricer
                  </Button>
                )}

                {current < step.length - 1 && (
                  <Button className="btn-next" onClick={() => this.next()}>
                    Next
                  </Button>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }
}

export default Settings;
