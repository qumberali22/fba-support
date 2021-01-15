import React from "react";
import list from "../../../../../assets/images/guide/list.svg";

class ListGuide extends React.Component {
  render() {
    console.log("PROPS: ", this.props);

    return (
      <section>
        <div className="mt-30">
          <div className="row">
            <div className="col-md-6">
              <h2 className="guidelist-h2">{this.props.heading}</h2>
              <ul className="guide-list">
                <li className="guide-item">
                  <img src={list} />
                  BuyBox Winning Stats
                </li>
                <li className="guide-item">
                  {" "}
                  <img src={list} />
                  BuyBox Winning Stats
                </li>
                <li className="guide-item">
                  {" "}
                  <img src={list} />
                  See Min Max Prices
                </li>
                <li className="guide-item">
                  {" "}
                  <img src={list} />
                  See All the Profits through Graph
                </li>
                <li className="guide-item">
                  {" "}
                  <img src={list} />
                  Total log of Repricer
                </li>
                <li className="guide-item">
                  {" "}
                  <img src={list} /> Set specific duration Stats
                </li>
              </ul>
            </div>
            <div className="col-md-6">
              <div className="list_guide_img">
                <img className="mx-100" src={this.props.Image} />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
}

export default ListGuide;
