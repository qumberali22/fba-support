import React from "react";
import BuyNow from "../../../../../assets/images/guide/buybox.svg";
import PriceChange from "../../../../../assets/images/guide/pricechange.svg";
import Filtering from "../../../../../assets/images/guide/filtering.svg";
import MinMax from "../../../../../assets/images/guide/minmax.svg";
import History from "../../../../../assets/images/guide/history.svg";
import Status from "../../../../../assets/images/guide/status.svg";
const Intro = [
  {
    img: BuyNow,
    title: "BuyNow",
    content:
      "Quickly jump to listings that are Buy Box winners or in the top 0 sellers",
  },
  {
    img: PriceChange,
    title: "Price changes",
    content:
      "Quickly jump to listings that are Buy Box winners or in the top 0 sellers",
  },
  {
    img: Filtering,
    title: "Powerful filtering",
    content:
      "Quickly jump to listings that are Buy Box winners or in the top 0 sellers",
  },
  {
    img: MinMax,
    title: "At Min and Max",
    content:
      "Quickly jump to listings that are Buy Box winners or in the top 0 sellers",
  },
  {
    img: History,
    title: "Product history",
    content:
      "Quickly jump to listings that are Buy Box winners or in the top 0 sellers",
  },
  {
    img: Status,
    title: "Product Stats",
    content:
      "Quickly jump to listings that are Buy Box winners or in the top 0 sellers",
  },
];
function Introduction() {
  return (
    <section>
      <div className="intro-box">
        <div className="text-center">
          <h4 className="intro-h4">
            A full suite of tools to beat your Amazon competitors
          </h4>
          <p className="intro-p">
            See current pricing data across all your listings and all your
            marketplaces.
          </p>
        </div>
        <div className="grid">
          <div className="d-flex flex-wrap">
            <div className="text-center" style={{ marginBottom: "20px" }}>
              <div className="row">
                {Intro.map((values, i) => (
                  <div className="col-md-4" style={{ padding: 0 }} key={i}>
                    <div className="grid-box">
                      <img src={values.img} />
                      <h3 className="grid-h3">{values.title}</h3>
                      <p>{values.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Introduction;
